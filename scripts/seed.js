import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbConfigPath = path.join(__dirname, '../database.yaml');
const dbConfig = yaml.load(fs.readFileSync(dbConfigPath, 'utf8'));

const {
  'sqlite_path': sqlitePath,
} = dbConfig;

const db = new sqlite3.Database(sqlitePath);

const employees = [
  {
    full_name: 'Nguele Jean Baptiste',
    email: 'nguele.jeanbaptiste@gmail.com',
    phone: '+237 690 123 456',
    date_of_birth: '1990-03-15',
    job_title: 'Ingénieur Logiciel',
    department: 'Informatique',
    salary: 450000,
    start_date: '2022-01-10',
    end_date: null,
  },
  {
    full_name: 'Mballa Marie Claire',
    email: 'mballa.marieclaire@gmail.com',
    phone: '+237 677 234 567',
    date_of_birth: '1985-07-22',
    job_title: 'Responsable RH',
    department: 'Ressources Humaines',
    salary: 380000,
    start_date: '2020-06-01',
    end_date: null,
  },
  {
    full_name: 'Tchouameni Paul',
    email: 'tchouameni.paul@gmail.com',
    phone: '+237 655 345 678',
    date_of_birth: '1992-11-08',
    job_title: 'Designer Produit',
    department: 'Design',
    salary: 420000,
    start_date: '2021-09-15',
    end_date: null,
  },
  {
    full_name: 'Biya Sandrine Flore',
    email: 'biya.sandrineflore@gmail.com',
    phone: '+237 699 456 789',
    date_of_birth: '1995-04-30',
    job_title: 'Comptable',
    department: 'Finance',
    salary: 350000,
    start_date: '2023-03-01',
    end_date: null,
  },
  {
    full_name: 'Atangana Hervé',
    email: 'atangana.herve@gmail.com',
    phone: '+237 682 567 890',
    date_of_birth: '1988-09-12',
    job_title: 'Chef de Projet',
    department: 'Management',
    salary: 500000,
    start_date: '2019-11-20',
    end_date: '2024-12-31',
  },
];

const timesheets = [
  {
    employee_id: 1,
    start_time: '2025-02-10 08:00:00',
    end_time: '2025-02-10 17:00:00',
    summary: 'Développement du module de connexion et revue de code.',
  },
  {
    employee_id: 2,
    start_time: '2025-02-11 08:00:00',
    end_time: '2025-02-11 13:00:00',
    summary: 'Entretiens de recrutement et mise à jour des politiques RH.',
  },
  {
    employee_id: 3,
    start_time: '2025-02-12 07:30:00',
    end_time: '2025-02-12 16:30:00',
    summary: 'Conception des maquettes du tableau de bord et présentation à l\'équipe.',
  },
  {
    employee_id: 4,
    start_time: '2025-02-13 09:00:00',
    end_time: '2025-02-13 15:00:00',
    summary: 'Clôture des comptes du mois de janvier et rapports financiers.',
  },
  {
    employee_id: 5,
    start_time: '2025-02-14 08:00:00',
    end_time: '2025-02-14 18:00:00',
    summary: 'Réunion de planification du projet avec les parties prenantes.',
  },
];


const insertData = (table, data) => {
  const columns = Object.keys(data[0]).join(', ');
  const placeholders = Object.keys(data[0]).map(() => '?').join(', ');

  const insertStmt = db.prepare(`INSERT INTO ${table} (${columns}) VALUES (${placeholders})`);

  data.forEach(row => {
    insertStmt.run(Object.values(row).map(v => v === null ? null : v));
  });

  insertStmt.finalize();
};

db.serialize(() => {
  insertData('employees', employees);
  insertData('timesheets', timesheets);
});

db.close(err => {
  if (err) {
    console.error(err.message);
  } else {
    console.log('Database seeded successfully.');
  }
});

