import {  Form, redirect, useLoaderData, useActionData, type ActionFunction } from "react-router";
import { getDB } from "~/db/getDB";

export async function loader() {
  const db = await getDB();
  const employees = await db.all('SELECT id, full_name FROM employees');
  return { employees };
}



export const action: ActionFunction = async ({ request }) => {
  const formData = await request.formData();

  const employee_id = formData.get("employee_id") as string; // <select /> input with name="employee_id"
  const start_time = formData.get("start_time") as string; // <input type="datetime-local" name="start_time" />
  const end_time = formData.get("end_time") as string; // <input type="datetime-local" name="end_time" />
  const summary = formData.get("summary") as string; // <input type="text" name="summary" />


  // validation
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
  `INSERT INTO timesheets (employee_id, start_time, end_time, summary) VALUES (?, ?, ?, ?)`,
  [
    employee_id,
    start_time.replace("T", " ") + ":00",
    end_time.replace("T", " ") + ":00",
    summary || null
  ]
);

  return redirect("/timesheets");
}

export default function NewTimesheetPage() {
  const { employees } = useLoaderData(); // Used to create a select input
  const actionData = useActionData();
  const errors = actionData?.errors ?? {};

  return (
    <div>
      <h1>Nouveau Timesheet</h1>

      <Form method="post">

        {/* Req 9 - Dropdown employés */}
        <div>
          <label htmlFor="employee_id">Employé *</label>
          <select name="employee_id" id="employee_id" required>
            <option value="">-- Sélectionner un employé --</option>
            {employees.map((employee: any) => (
              <option key={employee.id} value={employee.id}>
                {employee.full_name}
              </option>
            ))}
          </select>
          {errors.employee_id && <span style={{ color: "red" }}>{errors.employee_id}</span>}
        </div>

        {/* Req 8 - Start et end time */}
        <div>
          <label htmlFor="start_time">Heure de Début *</label>
          <input type="datetime-local" name="start_time" id="start_time" required />
          {errors.start_time && <span style={{ color: "red" }}>{errors.start_time}</span>}
        </div>

        <div>
          <label htmlFor="end_time">Heure de Fin *</label>
          <input type="datetime-local" name="end_time" id="end_time" required />
          {errors.end_time && <span style={{ color: "red" }}>{errors.end_time}</span>}
        </div>

        {/* Bonus 10 - Résumé */}
        <div>
          <label htmlFor="summary">Résumé du travail effectué</label>
          <textarea name="summary" id="summary" rows={4} placeholder="Décrivez le travail effectué durant cette période..." />
        </div>

        <button type="submit">Créer le Timesheet</button>
      </Form>

      {/* Req 10 - Navigation */}
      <hr />
      <ul>
        <li><a href="/timesheets">Liste des Timesheets</a></li>
        <li><a href="/employees">Liste des Employés</a></li>
      </ul>
    </div>
  );
}
