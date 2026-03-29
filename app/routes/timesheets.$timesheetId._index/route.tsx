import { Form, redirect, useLoaderData, useActionData, type ActionFunction } from "react-router";
import { getDB } from "~/db/getDB";

export async function loader({ params }: any) {
  const db = await getDB();
  const timesheet = await db.get("SELECT * FROM timesheets WHERE id = ?", [params.timesheetId]);

  if (!timesheet) {
    throw new Response("Timesheet introuvable", { status: 404 });
  }

  const employees = await db.all("SELECT id, full_name FROM employees");

  return { timesheet, employees };
}

export const action: ActionFunction = async ({ request, params }) => {
  const formData = await request.formData();

  const employee_id = formData.get("employee_id") as string;
  const start_time = formData.get("start_time") as string;
  const end_time = formData.get("end_time") as string;
  const summary = formData.get("summary") as string;

  // Validation
  const errors: Record<string, string> = {};

  if (!employee_id) errors.employee_id = "Veuillez sélectionner un employé.";
  if (!start_time) errors.start_time = "L'heure de début est requise.";
  if (!end_time) errors.end_time = "L'heure de fin est requise.";

  if (start_time && end_time) {
    const start = new Date(start_time);
    const end = new Date(end_time);
    if (end <= start) {
      errors.end_time = "L'heure de fin doit être après l'heure de début.";
    }
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  const db = await getDB();
  await db.run(
  `UPDATE timesheets 
   SET employee_id = ?, start_time = ?, end_time = ?, summary = ?
   WHERE id = ?`,
  [
    employee_id,
    start_time.replace("T", " ") + ":00",
    end_time.replace("T", " ") + ":00",
    summary || null,
    params.timesheetId
  ]
);

  return redirect("/timesheets");
};


export default function TimesheetPage() {
  const { timesheet, employees } = useLoaderData();
  const actionData = useActionData();
  const errors = actionData?.errors ?? {};

  // Formater les dates pour datetime-local (format: YYYY-MM-DDTHH:MM)
  const formatDateTimeLocal = (datetime: string) => {
    if (!datetime) return "";
    return new Date(datetime).toISOString().slice(0, 16);
  };

  return (
    <div>
      <h1>Timesheet #{timesheet.id}</h1>

      <Form method="post">

        {/* Dropdown employés */}
        <div>
          <label htmlFor="employee_id">Employé *</label>
          <select name="employee_id" id="employee_id" required defaultValue={timesheet.employee_id}>
            <option value="">-- Sélectionner un employé --</option>
            {employees.map((employee: any) => (
              <option key={employee.id} value={employee.id}>
                {employee.full_name}
              </option>
            ))}
          </select>
          {errors.employee_id && <span style={{ color: "red" }}>{errors.employee_id}</span>}
        </div>

        {/* Start et end time */}
        <div>
          <label htmlFor="start_time">Heure de Début *</label>
          <input
            type="datetime-local"
            name="start_time"
            id="start_time"
            defaultValue={formatDateTimeLocal(timesheet.start_time)}
            required
          />
          {errors.start_time && <span style={{ color: "red" }}>{errors.start_time}</span>}
        </div>

        <div>
          <label htmlFor="end_time">Heure de Fin *</label>
          <input
            type="datetime-local"
            name="end_time"
            id="end_time"
            defaultValue={formatDateTimeLocal(timesheet.end_time)}
            required
          />
          {errors.end_time && <span style={{ color: "red" }}>{errors.end_time}</span>}
        </div>

        {/* Résumé */}
        <div>
          <label htmlFor="summary">Résumé du travail effectué</label>
          <textarea
            name="summary"
            id="summary"
            rows={4}
            defaultValue={timesheet.summary}
            placeholder="Décrivez le travail effectué durant cette période..."
          />
        </div>

        <button type="submit">Mettre à Jour</button>
      </Form>

      {/* Navigation */}
      <hr />
      <ul>
        <li><a href="/timesheets">Liste des Timesheets</a></li>
        <li><a href={`/employees/${timesheet.employee_id}`}>Voir l'Employé</a></li>
        <li><a href="/employees">Liste des Employés</a></li>
        <li><a href="/timesheets/new">Nouveau Timesheet</a></li>
      </ul>
    </div>
  );
}
