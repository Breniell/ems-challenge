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
    <div>
      <h1>Timesheets</h1>

      <ul>
        <li><a href="/timesheets/new">Nouveau Timesheet</a></li>
        <li><a href="/employees">Liste des Employés</a></li>
      </ul>

      <hr />

      {/* Toggle */}
      <div>
        <button onClick={() => setView("table")} disabled={view === "table"}>
          Vue Tableau
        </button>
        <button onClick={() => setView("calendar")} disabled={view === "calendar"}>
          Vue Calendrier
        </button>
      </div>

      <hr />

      {/* Recherche */}
      <div>
        <input
          type="text"
          placeholder="Rechercher par employé, résumé, date..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Filtre par employé */}
      <div>
        <label htmlFor="filterEmployee">Filtrer par employé : </label>
        <select
          id="filterEmployee"
          value={filterEmployee}
          onChange={(e) => setFilterEmployee(e.target.value)}
        >
          <option value="">-- Tous les employés --</option>
          {uniqueEmployees.map((emp: any) => (
            <option key={emp.id} value={emp.id}>
              {emp.name}
            </option>
          ))}
        </select>
      </div>

      <p>{filtered.length} timesheet(s) trouvé(s)</p>

      <hr />

      {/* Vue Tableau */}
      {view === "table" ? (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Employé</th>
              <th>Heure de Début</th>
              <th>Heure de Fin</th>
              <th>Résumé</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6}>Aucun timesheet trouvé.</td>
              </tr>
            ) : (
              filtered.map((timesheet: any) => (
                <tr key={timesheet.id}>
                  <td>{timesheet.id}</td>
                  <td>
                    <a href={`/employees/${timesheet.employee_id}`}>
                      {timesheet.full_name}
                    </a>
                  </td>
                  <td>{timesheet.start_time}</td>
                  <td>{timesheet.end_time}</td>
                  <td>{timesheet.summary ?? "—"}</td>
                  <td>
                    <a href={`/timesheets/${timesheet.id}`}>Voir</a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      ) : (
        /* Vue Calendrier */
        <div style={{ height: "600px" }}>
          <ScheduleXCalendar calendarApp={calendar} />
        </div>
      )}

    </div>
  );
}
