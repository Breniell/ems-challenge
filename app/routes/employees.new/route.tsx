import { Form, redirect, useActionData, type ActionFunction } from "react-router";
import { getDB } from "~/db/getDB";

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
    <div>
      <h1>Create New Employee</h1>
      <Form method="post">
        {/* Champs personnels */}
        <h2>Informations Personnelles</h2>

        <div>
          <label htmlFor="full_name">Nom Complet *</label>
          <input type="text" name="full_name" id="full_name" required />
          {errors.full_name && <span style={{ color: "red" }}>{errors.full_name}</span>}
        </div>

        <div>
          <label htmlFor="email">Email *</label>
          <input type="email" name="email" id="email" required />
          {errors.email && <span style={{ color: "red" }}>{errors.email}</span>}
        </div>

        <div>
          <label htmlFor="phone">Téléphone</label>
          <input type="tel" name="phone" id="phone" placeholder="+237 6XX XXX XXX" />
          {errors.phone && <span style={{ color: "red" }}>{errors.phone}</span>}
        </div>

        <div>
          <label htmlFor="date_of_birth">Date de Naissance</label>
          <input type="date" name="date_of_birth" id="date_of_birth" />
          {errors.date_of_birth && <span style={{ color: "red" }}>{errors.date_of_birth}</span>}
        </div>

        {/* Champs professionnels */}
        <h2>Informations Professionnelles</h2>

        <div>
          <label htmlFor="job_title">Poste</label>
          <input type="text" name="job_title" id="job_title" />
        </div>

        <div>
          <label htmlFor="department">Département</label>
          <input type="text" name="department" id="department" />
        </div>

        <div>
          <label htmlFor="salary">Salaire (FCFA)</label>
          <input type="number" name="salary" id="salary" min="0" step="1000" />
          {errors.salary && <span style={{ color: "red" }}>{errors.salary}</span>}
        </div>

        <div>
          <label htmlFor="start_date">Date de Début *</label>
          <input type="date" name="start_date" id="start_date" required />
          {errors.start_date && <span style={{ color: "red" }}>{errors.start_date}</span>}
        </div>

        <div>
          <label htmlFor="end_date">Date de Fin</label>
          <input type="date" name="end_date" id="end_date" />
        </div>

        <button type="submit">Créer l'Employé</button>
      </Form>

      {/* Req 4 - Navigation */}
      <hr />
      <ul>
        <li><a href="/employees">Liste des Employés</a></li>
        <li><a href="/timesheets">Timesheets</a></li>
      </ul>
    </div>
  );
}
