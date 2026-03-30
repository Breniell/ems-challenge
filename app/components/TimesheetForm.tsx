import { Form } from "react-router";

interface TimesheetFormProps {
  timesheet?: any;
  employees: any[];
  errors?: Record<string, string>;
}

const formatDateTimeLocal = (datetime: string) => {
  if (!datetime) return "";
  return datetime.replace(" ", "T").slice(0, 16);
};

export default function TimesheetForm({ timesheet, employees, errors = {} }: TimesheetFormProps) {
  return (
    <Form method="post" className="space-y-6">

      <div className="bg-white rounded-xl shadow p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-700 border-b pb-2">
          Informations du Timesheet
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Dropdown employés */}
          <div className="md:col-span-2">
            <label htmlFor="employee_id" className="block text-sm font-medium text-gray-600 mb-1">
              Employé *
            </label>
            <select
              name="employee_id"
              id="employee_id"
              required
              defaultValue={timesheet?.employee_id ?? ""}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Sélectionner un employé --</option>
              {employees.map((employee: any) => (
                <option key={employee.id} value={employee.id}>
                  {employee.full_name}
                </option>
              ))}
            </select>
            {errors.employee_id && <p className="text-red-500 text-xs mt-1">{errors.employee_id}</p>}
          </div>

          {/* Start time */}
          <div>
            <label htmlFor="start_time" className="block text-sm font-medium text-gray-600 mb-1">
              Heure de Début *
            </label>
            <input
              type="datetime-local"
              name="start_time"
              id="start_time"
              defaultValue={timesheet ? formatDateTimeLocal(timesheet.start_time) : ""}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.start_time && <p className="text-red-500 text-xs mt-1">{errors.start_time}</p>}
          </div>

          {/* End time */}
          <div>
            <label htmlFor="end_time" className="block text-sm font-medium text-gray-600 mb-1">
              Heure de Fin *
            </label>
            <input
              type="datetime-local"
              name="end_time"
              id="end_time"
              defaultValue={timesheet ? formatDateTimeLocal(timesheet.end_time) : ""}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.end_time && <p className="text-red-500 text-xs mt-1">{errors.end_time}</p>}
          </div>

          {/* Résumé */}
          <div className="md:col-span-2">
            <label htmlFor="summary" className="block text-sm font-medium text-gray-600 mb-1">
              Résumé du travail effectué
            </label>
            <textarea
              name="summary"
              id="summary"
              rows={4}
              defaultValue={timesheet?.summary ?? ""}
              placeholder="Décrivez le travail effectué durant cette période..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

        </div>
      </div>

      <button
        type="submit"
        className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition-colors"
      >
        {timesheet ? "Mettre à Jour" : "Créer le Timesheet"}
      </button>

    </Form>
  );
}