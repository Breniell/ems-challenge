import { Form } from "react-router";

interface EmployeeFormProps {
  employee?: any;
  errors?: Record<string, string>;
}

export default function EmployeeForm({ employee, errors = {} }: EmployeeFormProps) {
  return (
    <Form method="post" className="space-y-6">

      {/* Informations Personnelles */}
      <div className="bg-white rounded-xl shadow p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-700 border-b pb-2">
          Informations Personnelles
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div>
            <label htmlFor="full_name" className="block text-sm font-medium text-gray-600 mb-1">
              Nom Complet *
            </label>
            <input
              type="text"
              name="full_name"
              id="full_name"
              defaultValue={employee?.full_name ?? ""}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name}</p>}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-600 mb-1">
              Email *
            </label>
            <input
              type="email"
              name="email"
              id="email"
              defaultValue={employee?.email ?? ""}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-600 mb-1">
              Téléphone
            </label>
            <input
              type="tel"
              name="phone"
              id="phone"
              defaultValue={employee?.phone ?? ""}
              placeholder="+237 6XX XXX XXX"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-600 mb-1">
              Date de Naissance
            </label>
            <input
              type="date"
              name="date_of_birth"
              id="date_of_birth"
              defaultValue={employee?.date_of_birth ?? ""}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.date_of_birth && <p className="text-red-500 text-xs mt-1">{errors.date_of_birth}</p>}
          </div>

        </div>
      </div>

      {/* Informations Professionnelles */}
      <div className="bg-white rounded-xl shadow p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-700 border-b pb-2">
          Informations Professionnelles
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div>
            <label htmlFor="job_title" className="block text-sm font-medium text-gray-600 mb-1">
              Poste
            </label>
            <input
              type="text"
              name="job_title"
              id="job_title"
              defaultValue={employee?.job_title ?? ""}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="department" className="block text-sm font-medium text-gray-600 mb-1">
              Département
            </label>
            <input
              type="text"
              name="department"
              id="department"
              defaultValue={employee?.department ?? ""}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="salary" className="block text-sm font-medium text-gray-600 mb-1">
              Salaire (FCFA)
            </label>
            <input
              type="number"
              name="salary"
              id="salary"
              defaultValue={employee?.salary ?? ""}
              min="0"
              step="1000"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.salary && <p className="text-red-500 text-xs mt-1">{errors.salary}</p>}
          </div>

          <div>
            <label htmlFor="start_date" className="block text-sm font-medium text-gray-600 mb-1">
              Date de Début *
            </label>
            <input
              type="date"
              name="start_date"
              id="start_date"
              defaultValue={employee?.start_date ?? ""}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.start_date && <p className="text-red-500 text-xs mt-1">{errors.start_date}</p>}
          </div>

          <div>
            <label htmlFor="end_date" className="block text-sm font-medium text-gray-600 mb-1">
              Date de Fin
            </label>
            <input
              type="date"
              name="end_date"
              id="end_date"
              defaultValue={employee?.end_date ?? ""}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

        </div>
      </div>

      <button
        type="submit"
        className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition-colors"
      >
        {employee ? "Mettre à Jour" : "Créer l'Employé"}
      </button>

    </Form>
  );
}