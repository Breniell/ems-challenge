import { Form, redirect, useLoaderData, useActionData, type ActionFunction } from "react-router";
import { getDB } from "~/db/getDB";

export async function loader( { params }: any) {
   const db = await getDB();
  const employee = await db.get("SELECT * FROM employees WHERE id = ?", [params.employeeId]);

  if (!employee) {
    throw new Response("Employé introuvable", { status: 404 });
  }


  return {employee };
}

export const action: ActionFunction = async ({ request, params }) => {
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

  // Validation
  const errors: Record<string, string> = {};

  if (!full_name) errors.full_name = "Le nom complet est requis.";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Email invalide.";
  if (phone && !/^\+?[\d\s\-]{7,15}$/.test(phone)) errors.phone = "Numéro de téléphone invalide.";
  if (!start_date) errors.start_date = "La date de début est requise.";
  if (salary && isNaN(Number(salary))) errors.salary = "Le salaire doit être un nombre.";

  // Compliance : âge minimum 18 ans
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
    `UPDATE employees 
     SET full_name = ?, email = ?, phone = ?, date_of_birth = ?, job_title = ?, department = ?, salary = ?, start_date = ?, end_date = ?
     WHERE id = ?`,
    [full_name, email, phone || null, date_of_birth || null, job_title || null, department || null, salary ? Number(salary) : null, start_date, end_date || null, params.employeeId]
  );

  return redirect("/employees");
};

export default function EmployeePage() {
  const { employee } = useLoaderData();
  const actionData = useActionData();
  const errors = actionData?.errors ?? {};

  return (
    <div>
      <h1>Employé #{employee.id}</h1>

      <Form method="post">

        {/* Req 1 - Champs personnels */}
        <h2>Informations Personnelles</h2>

        <div>
          <label htmlFor="full_name">Nom Complet *</label>
          <input
            type="text"
            name="full_name"
            id="full_name"
            defaultValue={employee.full_name}
            required
          />
          {errors.full_name && <span style={{ color: "red" }}>{errors.full_name}</span>}
        </div>

        <div>
          <label htmlFor="email">Email *</label>
          <input
            type="email"
            name="email"
            id="email"
            defaultValue={employee.email}
            required
          />
          {errors.email && <span style={{ color: "red" }}>{errors.email}</span>}
        </div>

        <div>
          <label htmlFor="phone">Téléphone</label>
          <input
            type="tel"
            name="phone"
            id="phone"
            defaultValue={employee.phone}
            placeholder="+237 6XX XXX XXX"
          />
          {errors.phone && <span style={{ color: "red" }}>{errors.phone}</span>}
        </div>

        <div>
          <label htmlFor="date_of_birth">Date de Naissance</label>
          <input
            type="date"
            name="date_of_birth"
            id="date_of_birth"
            defaultValue={employee.date_of_birth}
          />
          {errors.date_of_birth && <span style={{ color: "red" }}>{errors.date_of_birth}</span>}
        </div>

        {/* Req 2 - Champs professionnels */}
        <h2>Informations Professionnelles</h2>

        <div>
          <label htmlFor="job_title">Poste</label>
          <input
            type="text"
            name="job_title"
            id="job_title"
            defaultValue={employee.job_title}
          />
        </div>

        <div>
          <label htmlFor="department">Département</label>
          <input
            type="text"
            name="department"
            id="department"
            defaultValue={employee.department}
          />
        </div>

        <div>
          <label htmlFor="salary">Salaire (FCFA)</label>
          <input
            type="number"
            name="salary"
            id="salary"
            defaultValue={employee.salary}
            min="0"
            step="1000"
          />
          {errors.salary && <span style={{ color: "red" }}>{errors.salary}</span>}
        </div>

        <div>
          <label htmlFor="start_date">Date de Début *</label>
          <input
            type="date"
            name="start_date"
            id="start_date"
            defaultValue={employee.start_date}
            required
          />
          {errors.start_date && <span style={{ color: "red" }}>{errors.start_date}</span>}
        </div>

        <div>
          <label htmlFor="end_date">Date de Fin</label>
          <input
            type="date"
            name="end_date"
            id="end_date"
            defaultValue={employee.end_date}
          />
        </div>

        <button type="submit">Mettre à Jour</button>
      </Form>

      {/* Req 4 - Navigation */}
      <hr />
      <ul>
        <li><a href="/employees">Liste des Employés</a></li>
        <li><a href="/employees/new">Nouvel Employé</a></li>
        <li><a href="/timesheets">Timesheets</a></li>
      </ul>
    </div>
  );
}
