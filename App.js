import { useState } from "react";
import { jsPDF } from "jspdf";
import {
  ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
  PieChart, Pie, Legend,
  LineChart, Line
} from "recharts";

const COLORS = ["#6C5CE7", "#00B894", "#FDCB6E", "#E17055"];

export default function App() {
  const [result, setResult] = useState(null);

  const [form, setForm] = useState({
    area:1500,
    floors:2,
    material_quality:3,
    labor_hours:450
  });

  const submitData = async () => {
    const res = await fetch("http://localhost:8000/plan", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body: JSON.stringify(form)
    });

    setResult(await res.json());
  };

  const generateInsights = () => {
    if (!result) return [];

    const insights = [];
    const workers = result.resources.workers;
    const cost = result.estimated_cost;
    const duration = result.total_duration;

    if (workers > 25)
      insights.push("High workforce allocation may increase coordination risk.");
    else if (workers > 15)
      insights.push("Moderate workforce allocation. Maintain supervision efficiency.");
    else
      insights.push("Lean workforce model with controlled operational risk.");

    if (cost > 2000000)
      insights.push("Enterprise-scale investment. Strong financial monitoring advised.");
    else if (cost > 1000000)
      insights.push("Large-scale construction budget. Monitor cost overruns.");
    else
      insights.push("Budget within controlled mid-scale limits.");

    if (duration > 120)
      insights.push("Long project duration increases exposure to delay risks.");
    else if (duration > 60)
      insights.push("Moderate timeline. Schedule buffer recommended.");
    else
      insights.push("Compact timeline with manageable execution risk.");

    return insights;
  };

  const downloadReport = () => {
    if (!result) return;

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("BuildWise Construction Report", 20, 20);

    doc.setFontSize(12);
    doc.text(`Estimated Cost: ₹${result.estimated_cost}`, 20, 40);
    doc.text(`Workers Required: ${result.resources.workers}`, 20, 50);
    doc.text(`Total Duration: ${result.total_duration} days`, 20, 60);

    const insights = generateInsights();
    doc.text("Insights:", 20, 75);

    insights.forEach((insight, index) => {
      doc.text(`- ${insight}`, 20, 85 + index * 10);
    });

    doc.save("BuildWise_Report.pdf");
  };

  const timelineData = result
    ? Object.keys(result.schedule).map(k => ({
        phase:k,
        duration: result.schedule[k].end - result.schedule[k].start
      }))
    : [];

  const costBreakdown = result
    ? [
        { name:"Cement", value:result.resources.cement_bags*400 },
        { name:"Steel", value:result.resources.steel_kg*70 },
        { name:"Labor", value:result.resources.workers*12000 },
        { name:"Misc", value:result.estimated_cost*0.15 }
      ]
    : [];

  const progressData = result ? result.progress_curve : [];

  return (
    <div style={page}>
      <h1 style={{marginBottom:30}}>
        BuildWise — AI Powered Construction Intelligence Platform
      </h1>

      {/* CONFIG SECTION */}
      <div style={configCard}>
        <h3 style={{marginBottom:20}}>Project Configuration</h3>

        <div style={inputGrid}>

          <div style={field}>
            <label style={label}>Area (sq ft)</label>
            <input
              style={input}
              type="number"
              value={form.area}
              onChange={e=>setForm({...form, area:Number(e.target.value)})}
            />
          </div>

          <div style={field}>
            <label style={label}>Number of Floors</label>
            <input
              style={input}
              type="number"
              value={form.floors}
              onChange={e=>setForm({...form, floors:Number(e.target.value)})}
            />
          </div>

          <div style={field}>
            <label style={label}>Material Quality (1–5)</label>
            <input
              style={input}
              type="number"
              min="1"
              max="5"
              value={form.material_quality}
              onChange={e=>setForm({...form, material_quality:Number(e.target.value)})}
            />
          </div>

          <div style={field}>
            <label style={label}>Total Labor Hours</label>
            <input
              style={input}
              type="number"
              value={form.labor_hours}
              onChange={e=>setForm({...form, labor_hours:Number(e.target.value)})}
            />
          </div>

        </div>

        <div style={{marginTop:20}}>
          <button style={primaryBtn} onClick={submitData}>
            Generate Plan
          </button>

          <button style={secondaryBtn} onClick={downloadReport}>
            Download Report
          </button>
        </div>
      </div>

      {result && (
        <div style={dashboardGrid}>

          {/* TIMELINE */}
          <div style={card}>
            <h3>Construction Timeline</h3>
            <ResponsiveContainer width="95%" height={250}>
              <BarChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3"/>
                <XAxis dataKey="phase"/>
                <YAxis/>
                <Tooltip/>
                <Bar dataKey="duration" barSize={22}>
                  {timelineData.map((_,i)=>(
                    <Cell key={i} fill={COLORS[i%COLORS.length]}/>
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* COST */}
          <div style={card}>
            <h3>Cost Distribution</h3>
            <ResponsiveContainer width="95%" height={250}>
              <PieChart>
                <Pie
                  data={costBreakdown}
                  dataKey="value"
                  outerRadius={80}
                  label={({value})=>`₹${Math.round(value)}`}
                >
                  {costBreakdown.map((_,i)=>(
                    <Cell key={i} fill={COLORS[i%COLORS.length]}/>
                  ))}
                </Pie>
                <Legend/>
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* PROGRESS */}
          <div style={card}>
            <h3>Progress Prediction</h3>
            <ResponsiveContainer width="95%" height={250}>
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3"/>
                <XAxis dataKey="week"/>
                <YAxis/>
                <Tooltip/>
                <Line
                  type="monotone"
                  dataKey="progress"
                  stroke="#00B894"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

        </div>
      )}
    </div>
  );
}

/* ---------- STYLES ---------- */

const page = {
  minHeight:"100vh",
  background:"linear-gradient(120deg,#0f2027,#203a43,#2c5364)",
  padding:40,
  color:"white",
  fontFamily:"Segoe UI"
};

const configCard = {
  background:"rgba(255,255,255,0.12)",
  padding:20,
  borderRadius:16,
  marginBottom:30
};

const dashboardGrid = {
  display:"grid",
  gridTemplateColumns:"repeat(auto-fit, minmax(360px, 1fr))",
  gap:20
};

const card = {
  background:"rgba(255,255,255,0.10)",
  padding:20,
  borderRadius:16,
  minHeight:300
};

const inputGrid = {
  display:"grid",
  gridTemplateColumns:"repeat(auto-fit, minmax(200px, 1fr))",
  gap:15
};

const field = {
  display:"flex",
  flexDirection:"column",
  gap:6
};

const label = {
  fontSize:"13px",
  fontWeight:"500",
  opacity:0.85
};

const input = {
  padding:10,
  borderRadius:8,
  border:"none"
};

const primaryBtn = {
  background:"#6C5CE7",
  color:"white",
  border:"none",
  padding:"8px 16px",
  borderRadius:8,
  cursor:"pointer",
  marginRight:10
};

const secondaryBtn = {
  background:"#00B894",
  color:"white",
  border:"none",
  padding:"8px 16px",
  borderRadius:8,
  cursor:"pointer"
};
