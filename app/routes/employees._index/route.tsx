import { useLoaderData } from "react-router"
import { useState } from "react"
import { getDB } from "~/db/getDB"

export async function loader() {
  const db = await getDB()
  const employees = await db.all("SELECT * FROM employees;")
  return { employees }
}

export default function EmployeesPage() {
  const { employees } = useLoaderData()

  const [search, setSearch] = useState("")
  const [sortField, setSortField] = useState<string>("id")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")
  const [filterDepartment, setFilterDepartment] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5


  const departments = Array.from(
    new Set(employees.map((e: any) => e.department).filter(Boolean))
  )


  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortOrder("asc")
    }

    setCurrentPage(1)
  }



  const sortIndicator = (field: string) => {
    if (sortField !== field) return "↕"
    return sortOrder === "asc" ? "↑" : "↓"
  }



  const filteredEmployees = employees
    .filter((e: any) =>
      filterDepartment ? e.department === filterDepartment : true
    )
    .filter((e: any) => {
      const q = search.toLowerCase()
      return (
        e.full_name?.toLowerCase().includes(q) ||
        e.email?.toLowerCase().includes(q) ||
        e.job_title?.toLowerCase().includes(q) ||
        e.department?.toLowerCase().includes(q)
      )
    })
    .sort((a: any, b: any) => {
      const valA = a[sortField] ?? ""
      const valB = b[sortField] ?? ""
      if (valA < valB) return sortOrder === "asc" ? -1 : 1
      if (valA > valB) return sortOrder === "asc" ? 1 : -1
      return 0
    })

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage)
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handleSearch = (value: string) => {
    setSearch(value)
    setCurrentPage(1)
  }

  const handleFilter = (value: string) => {
    setFilterDepartment(value)
    setCurrentPage(1)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Employés</h1>
        <div className="flex gap-3">
          <a href="/employees/new" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            Nouvel Employé
          </a>
          <a href="/timesheets" className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            Timesheets
          </a>
        </div>
      </div>

      {/* Recherche + Filtre */}
      <div className="bg-white rounded-xl shadow p-4 mb-4 flex flex-col md:flex-row gap-3">
        <input
          type="text"
          placeholder="Rechercher par nom, email, poste, département..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={filterDepartment}
          onChange={(e) => handleFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">-- Tous les départements --</option>
          {departments.map((dept: any) => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
      </div>

      {/* Compteur */}
      <p className="text-sm text-gray-500 mb-2">
        {filteredEmployees.length} employé(s) — Page {currentPage} sur {totalPages === 0 ? 1 : totalPages}
      </p>

      {/* Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden mb-4">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th onClick={() => handleSort("id")} className="px-4 py-3 text-left cursor-pointer hover:bg-gray-100 select-none">
                N° {sortIndicator("id")}
              </th>
              <th onClick={() => handleSort("full_name")} className="px-4 py-3 text-left cursor-pointer hover:bg-gray-100 select-none">
                Nom Complet {sortIndicator("full_name")}
              </th>
              <th onClick={() => handleSort("job_title")} className="px-4 py-3 text-left cursor-pointer hover:bg-gray-100 select-none">
                Poste {sortIndicator("job_title")}
              </th>
              <th onClick={() => handleSort("department")} className="px-4 py-3 text-left cursor-pointer hover:bg-gray-100 select-none">
                Département {sortIndicator("department")}
              </th>
              <th onClick={() => handleSort("email")} className="px-4 py-3 text-left cursor-pointer hover:bg-gray-100 select-none">
                Email {sortIndicator("email")}
              </th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedEmployees.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Aucun employé trouvé.
                </td>
              </tr>
            ) : (
              paginatedEmployees.map((employee: any) => (
                <tr key={employee.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-500">{employee.id}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{employee.full_name}</td>
                  <td className="px-4 py-3 text-gray-600">{employee.job_title ?? "—"}</td>
                  <td className="px-4 py-3">
                    {employee.department ? (
                      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                        {employee.department}
                      </span>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{employee.email}</td>
                  <td className="px-4 py-3">
                    <a href={`/employees/${employee.id}`} className="text-blue-600 hover:underline text-xs font-medium">
                      Voir
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-1">
        <button
          onClick={() => setCurrentPage(1)}
          disabled={currentPage === 1}
          className="px-3 py-1 rounded-lg text-sm border border-gray-300 disabled:opacity-40 hover:bg-gray-100"
        >
          «
        </button>
        <button
          onClick={() => setCurrentPage(p => p - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1 rounded-lg text-sm border border-gray-300 disabled:opacity-40 hover:bg-gray-100"
        >
          ‹
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            disabled={currentPage === page}
            className={`px-3 py-1 rounded-lg text-sm border transition-colors ${
              currentPage === page
                ? "bg-blue-600 text-white border-blue-600"
                : "border-gray-300 hover:bg-gray-100"
            }`}
          >
            {page}
          </button>
        ))}
        <button
          onClick={() => setCurrentPage(p => p + 1)}
          disabled={currentPage === totalPages || totalPages === 0}
          className="px-3 py-1 rounded-lg text-sm border border-gray-300 disabled:opacity-40 hover:bg-gray-100"
        >
          ›
        </button>
        <button
          onClick={() => setCurrentPage(totalPages)}
          disabled={currentPage === totalPages || totalPages === 0}
          className="px-3 py-1 rounded-lg text-sm border border-gray-300 disabled:opacity-40 hover:bg-gray-100"
        >
          »
        </button>
      </div>

    </div>
  )
}
