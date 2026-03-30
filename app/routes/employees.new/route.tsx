import {redirect, useActionData, type ActionFunction } from "react-router";
import { getDB } from "~/db/getDB";
import EmployeeForm from "~/components/EmployeeForm";
export const action: ActionFunction = async ({ request }) => {
  const formData = await request.formData();

  const full_name = formData.get("full_name") as string;
  const email = formData.get("email") as string;
  const phone = formData.get("phone") as string;
  const date_of_birth = formData.get("date_of_birth") as string;
  const job_title = formData.get("job_title") as string;
  const department = formData.get("department") as string;
  const salary = formData.get("salary") as string;
  const start_date = formData.get("start_date") as string;
  const end_date = formData.get("end_date") as string | null;

  // Validation côté serveur
  const errors: Record<string, string> = {};

  if (!full_name) errors.full_name = "Le nom complet est requis.";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Email invalide.";
  if (phone && !/^\+?[\d\s\-]{7,15}$/.test(phone)) errors.phone = "Numéro de téléphone invalide.";
  if (!start_date) errors.start_date = "La date de début est requise.";
  if (salary && isNaN(Number(salary))) errors.salary = "Le salaire doit être un nombre.";

  // Bonus Compliance : âge minimum 18 ans
  if (date_of_birth) {
    const dob = new Date(date_of_birth);
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    const realAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate()) ? age - 1 : age;
    if (realAge < 18) errors.date_of_birth = "L'employé doit avoir au moins 18 ans.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  const db = await getDB();
  await db.run(
    `INSERT INTO employees (full_name, email, phone, date_of_birth, job_title, department, salary, start_date, end_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [full_name, email, phone || null, date_of_birth || null, job_title || null, department || null, salary ? Number(salary) : null, start_date, end_date || null]
  );

  return redirect("/employees");
}

export default function NewEmployeePage() {
  const actionData = useActionData();
  const errors = actionData?.errors ?? {};

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Nouvel Employé</h1>
      <EmployeeForm errors={errors} />
      <hr className="my-6" />
      <ul className="flex gap-4 text-sm">
        <li><a href="/employees" className="text-blue-600 hover:underline">← Liste des Employés</a></li>
        <li><a href="/timesheets" className="text-blue-600 hover:underline">Timesheets</a></li>
      </ul>
    </div>
  );
}
