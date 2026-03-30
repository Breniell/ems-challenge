import {redirect, useLoaderData, useActionData, type ActionFunction } from "react-router";
import { getDB } from "~/db/getDB";
import TimesheetForm from "~/components/TimesheetForm";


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


  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Timesheet {timesheet.id}</h1>
      <TimesheetForm timesheet={timesheet} employees={employees} errors={errors} />
      <hr className="my-6" />
      <ul className="flex gap-4 text-sm">
        <li><a href="/timesheets" className="text-blue-600 hover:underline">← Liste des Timesheets</a></li>
        <li><a href={`/employees/${timesheet.employee_id}`} className="text-blue-600 hover:underline">Voir l'Employé</a></li>
        <li><a href="/employees" className="text-blue-600 hover:underline">Liste des Employés</a></li>
        <li><a href="/timesheets/new" className="text-blue-600 hover:underline">Nouveau Timesheet</a></li>
      </ul>
    </div>
  );
}
