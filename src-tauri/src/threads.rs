//! Every thread the engine starts, under a name, and the processor time each
//! name has spent.
//!
//! The name shows in a debugger and in tools that list a process's threads.
//! With More detail on, the log hears once a minute what each name spent, so a
//! source that costs too much can be found from the log alone.

use std::collections::BTreeMap;
use std::sync::Mutex;
use std::thread::{self, JoinHandle};
use std::time::{Duration, Instant};

/// Start a thread under a name. Like `thread::spawn`, it panics if the system
/// can't start one.
pub fn spawn<F, T>(name: &str, f: F) -> JoinHandle<T>
where
    F: FnOnce() -> T + Send + 'static,
    T: Send + 'static,
{
    let tag = name.to_string();
    thread::Builder::new()
        .name(name.to_string())
        .spawn(move || {
            let _here = Here::enter(tag);
            f()
        })
        .expect("failed to spawn thread")
}

#[derive(Default)]
struct Ledger {
    /// Threads running now, by system thread id.
    live: BTreeMap<u32, String>,
    /// What threads that have ended spent, by name.
    ended: BTreeMap<String, Duration>,
    /// What each name had spent at the last report, and when that was.
    reported: BTreeMap<String, Duration>,
    reported_process: Duration,
    reported_at: Option<Instant>,
}

static LEDGER: Mutex<Option<Ledger>> = Mutex::new(None);

/// Held for as long as a named thread runs: it puts the thread in the ledger,
/// and on the way out moves what it spent to its name.
struct Here {
    id: Option<u32>,
}

impl Here {
    fn enter(name: String) -> Self {
        let id = platform::current();
        if let (Some(id), Ok(mut guard)) = (id, LEDGER.lock()) {
            guard
                .get_or_insert_with(Ledger::default)
                .live
                .insert(id, name);
        }
        Self { id }
    }
}

impl Drop for Here {
    fn drop(&mut self) {
        let Some(id) = self.id else {
            return;
        };
        let spent = platform::own().unwrap_or_default();
        if let Ok(mut guard) = LEDGER.lock() {
            let ledger = guard.get_or_insert_with(Ledger::default);
            if let Some(name) = ledger.live.remove(&id) {
                *ledger.ended.entry(name).or_default() += spent;
            }
        }
    }
}

/// What each name spent since the last report, busiest first, and what the
/// whole process spent, the event loop and the web view's bridge included.
/// None where the system can't say.
pub fn spent() -> Option<String> {
    let process = platform::process()?;
    let mut guard = LEDGER.lock().ok()?;
    let ledger = guard.get_or_insert_with(Ledger::default);

    let mut totals = ledger.ended.clone();
    for (&id, name) in &ledger.live {
        // A thread that ended between the two looks has already moved its
        // time to `ended`.
        if let Some(t) = platform::of(id) {
            *totals.entry(name.clone()).or_default() += t;
        }
    }
    let since = ledger.reported_at.map(|at| at.elapsed());
    let line = report(
        &totals,
        &ledger.reported,
        process,
        ledger.reported_process,
        since,
    );
    ledger.reported = totals;
    ledger.reported_process = process;
    ledger.reported_at = Some(Instant::now());
    Some(line)
}

/// The line `spent` logs. Names that spent under a millisecond are left out.
fn report(
    now: &BTreeMap<String, Duration>,
    before: &BTreeMap<String, Duration>,
    process: Duration,
    process_before: Duration,
    since: Option<Duration>,
) -> String {
    let mut used: Vec<(&str, Duration)> = now
        .iter()
        .map(|(name, t)| {
            let was = before.get(name).copied().unwrap_or_default();
            (name.as_str(), t.saturating_sub(was))
        })
        .filter(|(_, d)| *d >= Duration::from_millis(1))
        .collect();
    used.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));
    let names: Vec<String> = used
        .iter()
        .map(|(name, d)| format!("{name} {} ms", d.as_millis()))
        .collect();
    let all = process.saturating_sub(process_before).as_millis();
    let span = match since {
        Some(s) => format!("in {} s", s.as_secs()),
        None => "since start".to_string(),
    };
    if names.is_empty() {
        format!("processor time {span}: {all} ms in all")
    } else {
        format!(
            "processor time {span}: {}; {all} ms in all",
            names.join(", ")
        )
    }
}

#[cfg(windows)]
#[allow(unsafe_code)]
mod platform {
    use std::time::Duration;

    use windows::Win32::Foundation::{CloseHandle, FILETIME, HANDLE};
    use windows::Win32::System::Threading::{
        GetCurrentProcess, GetCurrentThread, GetCurrentThreadId, GetProcessTimes, GetThreadTimes,
        OpenThread, THREAD_QUERY_LIMITED_INFORMATION,
    };

    /// Kernel plus user time, from the hundred-nanosecond counts Windows keeps.
    fn total(kernel: FILETIME, user: FILETIME) -> Duration {
        let ticks = |t: FILETIME| (u64::from(t.dwHighDateTime) << 32) | u64::from(t.dwLowDateTime);
        Duration::from_nanos((ticks(kernel) + ticks(user)).saturating_mul(100))
    }

    fn times(thread: HANDLE) -> Option<Duration> {
        let mut t = [FILETIME::default(); 4];
        let [created, exited, kernel, user] = &mut t;
        // SAFETY: a live handle and out-pointers to locals.
        unsafe { GetThreadTimes(thread, created, exited, kernel, user) }.ok()?;
        Some(total(t[2], t[3]))
    }

    pub fn current() -> Option<u32> {
        // SAFETY: no arguments; it can't fail.
        Some(unsafe { GetCurrentThreadId() })
    }

    /// What the calling thread has spent.
    pub fn own() -> Option<Duration> {
        // SAFETY: a pseudo-handle for the calling thread; it needs no closing.
        times(unsafe { GetCurrentThread() })
    }

    /// What another of this process's threads has spent.
    pub fn of(id: u32) -> Option<Duration> {
        // SAFETY: opening a thread by id; a failure is an error value.
        let handle = unsafe { OpenThread(THREAD_QUERY_LIMITED_INFORMATION, false, id) }.ok()?;
        let spent = times(handle);
        // SAFETY: opened above and not used after this.
        let _ = unsafe { CloseHandle(handle) };
        spent
    }

    /// What the whole process has spent.
    pub fn process() -> Option<Duration> {
        let mut t = [FILETIME::default(); 4];
        let [created, exited, kernel, user] = &mut t;
        // SAFETY: a pseudo-handle for this process and out-pointers to locals.
        unsafe { GetProcessTimes(GetCurrentProcess(), created, exited, kernel, user) }.ok()?;
        Some(total(t[2], t[3]))
    }
}

/// Threads are named here too; only Windows keeps the ledger for now.
#[cfg(not(windows))]
mod platform {
    use std::time::Duration;

    pub fn current() -> Option<u32> {
        None
    }

    pub fn own() -> Option<Duration> {
        None
    }

    pub fn of(_: u32) -> Option<Duration> {
        None
    }

    pub fn process() -> Option<Duration> {
        None
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ms(n: u64) -> Duration {
        Duration::from_millis(n)
    }

    fn map(entries: &[(&str, u64)]) -> BTreeMap<String, Duration> {
        entries
            .iter()
            .map(|(n, t)| (n.to_string(), ms(*t)))
            .collect()
    }

    #[test]
    fn reports_what_each_name_spent_since_last_time_busiest_first() {
        let before = map(&[("poller.cpu", 100), ("poller.gpu", 1_000)]);
        let now = map(&[
            ("poller.cpu", 400),
            ("poller.gpu", 1_200),
            ("poller.net", 50),
        ]);
        assert_eq!(
            report(&now, &before, ms(2_000), ms(1_000), Some(Duration::from_secs(60))),
            "processor time in 60 s: poller.cpu 300 ms, poller.gpu 200 ms, poller.net 50 ms; 1000 ms in all"
        );
    }

    #[test]
    fn leaves_out_names_that_spent_nothing() {
        let both = map(&[("poller.disk", 30)]);
        assert_eq!(
            report(&both, &both, ms(5), ms(5), None),
            "processor time since start: 0 ms in all"
        );
    }

    #[test]
    fn a_named_thread_moves_its_time_to_its_name_when_it_ends() {
        let name = "test.ledger";
        spawn(name, || {
            // Spend a little, so the thread has something to hand over.
            let mut x = 0u64;
            for i in 0..2_000_000u64 {
                x = x.wrapping_add(i * i);
            }
            std::hint::black_box(x);
        })
        .join()
        .expect("the thread ran");
        let guard = LEDGER.lock().expect("ledger");
        let ledger = guard.as_ref().expect("a ledger");
        assert!(!ledger.live.values().any(|n| n == name), "gone from live");
        if cfg!(windows) {
            assert!(ledger.ended.contains_key(name), "its time kept by name");
        }
    }

    #[test]
    fn names_the_thread() {
        let got = spawn("test.named", || thread::current().name().map(String::from))
            .join()
            .expect("the thread ran");
        assert_eq!(got.as_deref(), Some("test.named"));
    }
}
