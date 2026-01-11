import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "job-tracker-js:v1";

const STATUSES = ["Applied", "OA", "Interview", "Offer", "Rejected"];

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [form, setForm] = useState({
    company: "",
    role: "",
    link: "",
    status: "Applied",
    date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  // Load from storage
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) setJobs(JSON.parse(raw));
  }, []);

  // Save to storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs
      .filter((j) =>
        statusFilter === "All" ? true : j.status === statusFilter
      )
      .filter((j) =>
        query
          ? j.company.toLowerCase().includes(query.toLowerCase()) ||
            j.role.toLowerCase().includes(query.toLowerCase())
          : true
      );
  }, [jobs, query, statusFilter]);

  function addJob() {
    if (!form.company || !form.role) return;

    const newJob = {
      id: Date.now(),
      ...form,
    };

    setJobs([newJob, ...jobs]);
    setForm({
      company: "",
      role: "",
      link: "",
      status: "Applied",
      date: new Date().toISOString().slice(0, 10),
      notes: "",
    });
  }

  function deleteJob(id) {
    setJobs(jobs.filter((j) => j.id !== id));
  }

  return (
    <div style={styles.page}>
      <h2>📌 Job Tracker</h2>

      <div style={styles.card}>
        <input
          placeholder="Company"
          value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
        />
        <input
          placeholder="Role"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        />
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
        >
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button onClick={addJob}>Add Job</button>
      </div>

      <div style={styles.filters}>
        <input
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option>All</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <ul>
        {filteredJobs.map((job) => (
          <li key={job.id} style={styles.jobItem}>
            <strong>{job.company}</strong> — {job.role} ({job.status})
            <button onClick={() => deleteJob(job.id)}>❌</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const styles = {
  page: { padding: 20 },
  card: { display: "flex", gap: 10, marginBottom: 10 },
  filters: { display: "flex", gap: 10, marginBottom: 10 },
  jobItem: { marginBottom: 6 },
};
