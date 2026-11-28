
import React, { useMemo, useState } from "react";
import { Bar, Doughnut, Radar } from "react-chartjs-2";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

export default function Analytics({ records = [] }) {
  const [selectedId, setSelectedId] = useState(null);

  const selected =
    records.find((c) => String(c.id) === String(selectedId)) || records[0];

  const averageScore = records.length
    ? Math.round(
        records.reduce((sum, c) => sum + c.score, 0) / records.length
      )
    : 0;

  const distribution = [
    { label: "Excellent (85-100)", min: 85, max: 100 },
    { label: "Good (70-84)", min: 70, max: 84 },
    { label: "Needs Review (50-69)", min: 50, max: 69 },
    { label: "Low (0-49)", min: 0, max: 49 },
  ];

  const distributionData = distribution.map(
    (item) =>
      records.filter(
        (c) => c.score >= item.min && c.score <= item.max
      ).length
  );

  const rankingData = {
    labels: records.map((c) => c.name),
    datasets: [
      {
        label: "Match Score",
        data: records.map((c) => c.score),
        backgroundColor: "#6558e8",
        borderRadius: 6,
      },
    ],
  };

  const skillStats = useMemo(() => {
    const stats = {};

    records.forEach((candidate) => {
      candidate.breakdown?.forEach((item) => {
        if (!stats[item.key]) {
          stats[item.key] = { total: 0, count: 0 };
        }

        stats[item.key].total += item.matched ? 100 : 0;
        stats[item.key].count++;
      });
    });

    return Object.entries(stats).map(([name, value]) => ({
      name,
      average: Math.round(value.total / value.count),
    }));
  }, [records]);

  const skillData = {
    labels: skillStats.map((s) => s.name),
    datasets: [
      {
        label: "Average Match",
        data: skillStats.map((s) => s.average),
        backgroundColor: "#16a085",
        borderRadius: 5,
      },
    ],
  };

  const radarData = {
    labels: selected?.breakdown?.map((item) => item.key) || [],
    datasets: [
      {
        label: selected?.name || "Candidate",
        data:
          selected?.breakdown?.map((item) =>
            item.matched ? 100 : 0
          ) || [],
        backgroundColor: "rgba(101,88,232,0.2)",
        borderColor: "#6558e8",
        pointBackgroundColor: "#6558e8",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
      x: {
        ticks: {
          autoSkip: true,
          maxRotation: 45,
          minRotation: 0,
        },
      },
    },
  };

  const cardStyle = {
    background: "#ffffff",
    padding: "clamp(14px, 3vw, 22px)",
    borderRadius: "12px",
    boxShadow: "0 3px 15px rgba(0,0,0,0.06)",
    minWidth: 0,
    width: "100%",
    overflow: "hidden",
  };

  const titleStyle = {
    fontSize: "clamp(14px, 2vw, 17px)",
    fontWeight: "600",
    marginBottom: "18px",
    color: "#25263a",
  };

  if (!records.length) {
    return <p>No candidate data available for analytics.</p>;
  }

  return (
    <section
      style={{
        padding: "clamp(12px, 2vw, 20px)",
        width: "100%",
        minWidth: 0,
      }}
    >
      <h2 style={{ marginBottom: "8px", fontSize: "clamp(19px, 3vw, 24px)" }}>
        Candidate Analytics
      </h2>

      <p style={{ color: "#777", marginBottom: "22px", fontSize: "13px" }}>
        Analytics generated from actual candidate screening scores.
      </p>

      {/* Summary Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
          gap: "14px",
          marginBottom: "20px",
          minWidth: 0,
        }}
      >
        <div style={cardStyle}>
          <h3>Total Candidates</h3>
          <h1>{records.length}</h1>
        </div>

        <div style={cardStyle}>
          <h3>Average Match Score</h3>
          <h1>{averageScore}%</h1>
        </div>

        <div style={cardStyle}>
          <h3>Strong Matches</h3>
          <h1>{records.filter((c) => c.score >= 70).length}</h1>
        </div>
      </div>

      {/* Charts */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
          gap: "16px",
          minWidth: 0,
        }}
      >
        <div style={cardStyle}>
          <h3 style={titleStyle}>Candidate Match Ranking</h3>
          <div style={{ height: "clamp(220px, 35vw, 300px)", width: "100%" }}>
            <Bar data={rankingData} options={chartOptions} />
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={titleStyle}>Score Distribution</h3>
          <div style={{ height: "clamp(220px, 35vw, 300px)", width: "100%" }}>
            <Doughnut
              data={{
                labels: distribution.map((d) => d.label),
                datasets: [
                  {
                    data: distributionData,
                    backgroundColor: [
                      "#6558e8",
                      "#16a085",
                      "#f0a33a",
                      "#e56b78",
                    ],
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
              }}
            />
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={titleStyle}>Average Skill Match</h3>
          <div style={{ height: "clamp(220px, 35vw, 300px)", width: "100%" }}>
            <Bar data={skillData} options={chartOptions} />
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={titleStyle}>Candidate Skill Profile</h3>

          <select
            value={selected?.id || ""}
            onChange={(e) => setSelectedId(e.target.value)}
            style={{
              padding: "10px",
              width: "100%",
              maxWidth: "100%",
              marginBottom: "15px",
              border: "1px solid #e5e7eb",
              borderRadius: "6px",
              fontSize: "13px",
              background: "#fff",
            }}
          >
            {records.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div style={{ height: "clamp(220px, 35vw, 270px)", width: "100%" }}>
            <Radar
              data={radarData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                },
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
