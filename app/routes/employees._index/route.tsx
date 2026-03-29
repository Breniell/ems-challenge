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

  // Barre de Recherche
  const [search, setSearch] = useState("")

  // Tri
  const [sortField, setSortField] = useState<string>("id")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")

  // Filtre par département
  const [filterDepartment, setFilterDepartment] = useState("")

   // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  // Liste unique de départements pour le filtre
  const departments = Array.from(
    new Set(employees.map((e: any) => e.department).filter(Boolean))
  )

  // Gestion du tri : clic sur la même colonne inverse l'ordre
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortOrder("asc")
    }
    // Retour à la page 1 quand on change le tri
    setCurrentPage(1)
  }

  // Indicateur visuel du tri
  const sortIndicator = (field: string) => {
    if (sortField !== field) return " ↕"
    return sortOrder === "asc" ? " ↑" : " ↓"
  }

  // Application du filtre, de la recherche et du tri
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

  // Pagination
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage)
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

    // Réinitialiser la page quand recherche ou filtre change
  const handleSearch = (value: string) => {
    setSearch(value)
    setCurrentPage(1)
  }

  const handleFilter = (value: string) => {
    setFilterDepartment(value)
    setCurrentPage(1)
  }

  return (
    <div>
      <h1>Employés</h1>

      {/* Navigation */}
      <ul>
        <li><a href="/employees/new">Nouvel Employé</a></li>
        <li><a href="/timesheets">Timesheets</a></li>
      </ul>

      <hr />

      {/* Barre de recherche */}
      <div>
        <input
          type="text"
          placeholder="Rechercher par nom, email, poste, département..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

       {/* Filtre par département */}
      <div>
        <label htmlFor="filterDepartment">Filtrer par département : </label>
        <select
          id="filterDepartment"
          value={filterDepartment}
          onChange={(e) => setFilterDepartment(e.target.value)}
        >
          <option value="">-- Tous les départements --</option>
          {departments.map((dept: any) => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
      </div>

       <hr />

      <p>
        {filteredEmployees.length} employé(s) trouvé(s) — 
        Page {currentPage} sur {totalPages === 0 ? 1 : totalPages}
      </p>

      {/* Table */}
      <table>
        <thead>
          <tr>
            <th onClick={() => handleSort("id")} style={{ cursor: "pointer" }}>
              #{sortIndicator("id")}
            </th>
            <th onClick={() => handleSort("full_name")} style={{ cursor: "pointer" }}>
              Nom Complet{sortIndicator("full_name")}
            </th>
            <th onClick={() => handleSort("job_title")} style={{ cursor: "pointer" }}>
              Poste{sortIndicator("job_title")}
            </th>
            <th onClick={() => handleSort("department")} style={{ cursor: "pointer" }}>
              Département{sortIndicator("department")}
            </th>
            <th onClick={() => handleSort("email")} style={{ cursor: "pointer" }}>
              Email{sortIndicator("email")}
            </th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {paginatedEmployees.length === 0 ? (
            <tr>
              <td colSpan={6}>Aucun employé trouvé.</td>
            </tr>
          ) : (
            paginatedEmployees.map((employee: any) => (
              <tr key={employee.id}>
                <td>{employee.id}</td>
                <td>{employee.full_name}</td>
                <td>{employee.job_title ?? "—"}</td>
                <td>{employee.department ?? "—"}</td>
                <td>{employee.email}</td>
                <td>
                  <a href={`/employees/${employee.id}`}>Voir</a>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

       {/* Contrôles pagination */}
      <div>
        <button
          onClick={() => setCurrentPage(1)}
          disabled={currentPage === 1}
        >
          «
        </button>
        <button
          onClick={() => setCurrentPage(p => p - 1)}
          disabled={currentPage === 1}
        >
          ‹
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            disabled={currentPage === page}
            style={{ fontWeight: currentPage === page ? "bold" : "normal" }}
          >
            {page}
          </button>
        ))}

        <button
          onClick={() => setCurrentPage(p => p + 1)}
          disabled={currentPage === totalPages || totalPages === 0}
        >
          ›
        </button>
        <button
          onClick={() => setCurrentPage(totalPages)}
          disabled={currentPage === totalPages || totalPages === 0}
        >
          »
        </button>
      </div>

    </div>
  )
}
