import { useLoaderData } from "react-router";
import { useState, useMemo } from "react";
import { getDB } from "~/db/getDB";
import { ScheduleXCalendar, useNextCalendarApp } from "@schedule-x/react";
import { createViewWeek, createViewMonthGrid } from "@schedule-x/calendar";
import "@schedule-x/theme-default/dist/index.css";
import "temporal-polyfill/global";

export async function loader() {
  const db = await getDB();
  const timesheetsAndEmployees = await db.all(
    `SELECT timesheets.*, employees.full_name, employees.id AS employee_id 
     FROM timesheets 
     JOIN employees ON timesheets.employee_id = employees.id`
  );
  
  return { timesheetsAndEmployees };
}

export default function TimesheetsPage() {
  const { timesheetsAndEmployees } = useLoaderData();
  const [view, setView] = useState<"table" | "calendar">("table");
  const [filterEmployee, setFilterEmployee] = useState("");
  const [search, setSearch] = useState("");

  // Liste unique d'employés pour le filtre
  const uniqueEmployees = Array.from(
    new Map(
      timesheetsAndEmployees.map((t: any) => [t.employee_id, t.full_name])
    ).entries()
  ).map(([id, name]) => ({ id, name }));

  // Pipeline filtre + recherche
  const filtered = timesheetsAndEmployees
    .filter((t: any) =>
      filterEmployee ? String(t.employee_id) === filterEmployee : true
    )
    .filter((t: any) => {
      const q = search.toLowerCase();
      return (
        t.full_name?.toLowerCase().includes(q) ||
        t.summary?.toLowerCase().includes(q) ||
        t.start_time?.toLowerCase().includes(q) ||
        t.end_time?.toLowerCase().includes(q)
      );
    });

  // Préparation des événements pour le calendrier
  const allCalendarEvents = useMemo(() =>
  timesheetsAndEmployees.map((t: any) => {
    const toZonedDateTime = (dt: string) => {
      const normalized = dt.replace(" ", "T");
      const plain = Temporal.PlainDateTime.from(normalized);
      return plain.toZonedDateTime("Africa/Douala");
    };

    return {
      id: String(t.id),
      title: t.full_name,
      start: toZonedDateTime(t.start_time),
      end: toZonedDateTime(t.end_time),
      description: t.summary ?? "",
    };
  }),
  [timesheetsAndEmployees]
);

  const calendar = useNextCalendarApp({
    views: [createViewWeek(), createViewMonthGrid()],
    events: allCalendarEvents,
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Timesheets</h1>
        <div className="flex gap-3">
          <a href="/timesheets/new" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            Nouveau Timesheet
          </a>
          <a href="/employees" className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            Employés
          </a>
        </div>
      </div>

      {/* Toggle */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setView("table")}
          disabled={view === "table"}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            view === "table"
              ? "bg-blue-600 text-white"
              : "bg-gray-100 hover:bg-gray-200 text-gray-700"
          }`}
        >
          Vue Tableau
        </button>
        <button
          onClick={() => setView("calendar")}
          disabled={view === "calendar"}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            view === "calendar"
              ? "bg-blue-600 text-white"
              : "bg-gray-100 hover:bg-gray-200 text-gray-700"
          }`}
        >
          Vue Calendrier
        </button>
      </div>

      {/* Recherche + Filtre */}
      <div className="bg-white rounded-xl shadow p-4 mb-4 flex flex-col md:flex-row gap-3">
        <input
          type="text"
          placeholder="Rechercher par employé, résumé, date..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={filterEmployee}
          onChange={(e) => setFilterEmployee(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">-- Tous les employés --</option>
          {uniqueEmployees.map((emp: any) => (
            <option key={emp.id} value={emp.id}>
              {emp.name}
            </option>
          ))}
        </select>
      </div>

      {/* Compteur */}
      <p className="text-sm text-gray-500 mb-2">
        {filtered.length} timesheet(s) trouvé(s)
      </p>

      {/* Vue Tableau */}
      {view === "table" ? (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">N°</th>
                <th className="px-4 py-3 text-left">Employé</th>
                <th className="px-4 py-3 text-left">Heure de Début</th>
                <th className="px-4 py-3 text-left">Heure de Fin</th>
                <th className="px-4 py-3 text-left">Résumé</th>
                <th className="px-4 py-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                    Aucun timesheet trouvé.
                  </td>
                </tr>
              ) : (
                filtered.map((timesheet: any) => (
                  <tr key={timesheet.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-500">{timesheet.id}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      <a href={`/employees/${timesheet.employee_id}`} className="text-blue-600 hover:underline">
                        {timesheet.full_name}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{timesheet.start_time}</td>
                    <td className="px-4 py-3 text-gray-600">{timesheet.end_time}</td>
                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{timesheet.summary ?? "—"}</td>
                    <td className="px-4 py-3">
                      <a href={`/timesheets/${timesheet.id}`} className="text-blue-600 hover:underline text-xs font-medium">
                        Voir
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden" style={{ height: "600px" }}>
          <ScheduleXCalendar calendarApp={calendar} />
        </div>
      )}

    </div>
  );
}
