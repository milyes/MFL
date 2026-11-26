import {
  createLead,
  createLogEntry,
  formatLogsJson,
  leadsToCsv,
} from '../mcldz/logger';
import { assert, assertEqual, type TestSuiteDefinition } from './types';

export const loggerSuite: TestSuiteDefinition = {
  id: 'logger',
  fileName: 'tests/test_logger.py',
  title: 'Journalisation, leads JSON & export CSV',
  tests: [
    {
      id: 'log-01',
      name: 'Crée un lead normalisé avec opérateur téléphonique DZ',
      run: () => {
        const lead = createLead({
          fullName: 'Amine Khelifi',
          phone: '0550 12 34 56',
          wilaya: 'Alger',
          category: 'E-Commerce',
          projectTitle: 'Atlas Craft DZ',
          amountDzd: 5400,
          paymentMethod: 'CIB',
        });
        assertEqual(lead.operator, 'Ooredoo');
        assert(lead.phone.startsWith('+213 5'), 'Téléphone normalisé attendu.');
      },
    },
    {
      id: 'log-02',
      name: 'Assainit le nom du client contre les balises HTML',
      run: () => {
        const lead = createLead({
          fullName: '<b>Ines</b>',
          phone: '0770123456',
          wilaya: 'Oran',
          category: 'Services',
          projectTitle: 'Safaa Pro',
          amountDzd: 3200,
          paymentMethod: 'Edahabia',
        });
        assert(!lead.fullName.includes('<b>'), 'Balises interdites dans fullName.');
      },
    },
    {
      id: 'log-03',
      name: 'Génère une entrée de journal horodatée ISO-8601',
      run: () => {
        const entry = createLogEntry('forge', 'OK', 'Compilation terminée');
        assert(entry.id.startsWith('log-'), 'Préfixe log- attendu.');
        assert(!Number.isNaN(Date.parse(entry.timestamp)), 'Horodatage ISO valide requis.');
      },
    },
    {
      id: 'log-04',
      name: 'Sérialise leads et journaux au schéma mcldz.export.v2',
      run: () => {
        const lead = createLead({
          fullName: 'Sara Mansouri',
          phone: '0661998877',
          wilaya: 'Béjaïa',
          category: 'Éducation',
          projectTitle: 'SpeakDZ',
          amountDzd: 7200,
          paymentMethod: 'Lead Web',
        });
        const entry = createLogEntry('analyzer', 'INFO', 'Analyse OK');
        const parsed = JSON.parse(formatLogsJson([lead], [entry]));
        assertEqual(parsed.schema, 'mcldz.export.v2');
        assertEqual(parsed.counts.leads, 1);
        assertEqual(parsed.counts.logs, 1);
      },
    },
    {
      id: 'log-05',
      name: 'Exporte les leads au format CSV avec en-têtes complets',
      run: () => {
        const lead = createLead({
          fullName: 'Karim Ziani',
          phone: '0551112233',
          wilaya: 'Sétif',
          category: 'Tech & SaaS',
          projectTitle: 'Fatora Cloud',
          amountDzd: 7900,
          paymentMethod: 'CIB',
        });
        const csv = leadsToCsv([lead]);
        const lines = csv.split('\n');
        assertEqual(lines.length, 2);
        assert(lines[0].includes('amountDzd'), 'Colonne amountDzd requise.');
      },
    },
  ],
};
