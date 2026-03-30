import { redirect, useLoaderData, useActionData, type ActionFunction } from "react-router";
import { getDB } from "~/db/getDB";
import TimesheetForm from "~/components/TimesheetForm";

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
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Nouveau Timesheet</h1>
      <TimesheetForm employees={employees} errors={errors} />
      <hr className="my-6" />
      <ul className="flex gap-4 text-sm">
        <li><a href="/timesheets" className="text-blue-600 hover:underline">← Liste des Timesheets</a></li>
        <li><a href="/employees" className="text-blue-600 hover:underline">Liste des Employés</a></li>
      </ul>
    </div>
  );
}
