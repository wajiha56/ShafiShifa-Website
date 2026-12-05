import type { Express } from 'express';
import path from 'path';
import { firestoreDb } from '../firestoreAdmin.ts';
import { findUcBySlug, renderUcStaticPage } from '../ucPages.ts';
import type { ServerContext } from '../serverContext.ts';
import { toPublicProviderResponse } from './publicProviderFields.ts';

/**
 * Public provider details, prerendered /uc/:slug pages and doctor profile deep links.
 */
export function mountDirectory(app: Express, ctx: ServerContext) {
  // API: Get Public Provider Details by ID
  app.get('/api/public/provider/:id', async (req, res) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ success: false, error: 'Provider ID is required.' });
      }

      const collectionsToSearch = ['doctors_public', 'pharmacies_public', 'labs_public'];

      // Check direct document IDs in parallel first
      const directSnaps = await Promise.all(
        collectionsToSearch.map((colName) => firestoreDb.collection(colName).doc(id).get())
      );
      let foundRecord: any = null;
      for (const docSnap of directSnaps) {
        if (docSnap.exists) {
          foundRecord = { id: docSnap.id, ...docSnap.data() };
          break;
        }
      }

      // Fallback: check originalProviderId across collections in parallel (limit 1 each)
      if (!foundRecord) {
        const querySnaps = await Promise.all(
          collectionsToSearch.map((colName) =>
            firestoreDb.collection(colName).where('originalProviderId', '==', id).limit(1).get()
          )
        );
        for (const qSnap of querySnaps) {
          if (!qSnap.empty) {
            const match = qSnap.docs[0];
            foundRecord = { id: match.id, ...match.data() };
            break;
          }
        }
      }

      if (!foundRecord) {
        return res.status(404).json({ success: false, error: 'Public provider record not found.' });
      }

      // Only what the record really holds; legacy placeholder values come back as null (PROMPT 0 rule 5).
      const publicFieldsOnly = toPublicProviderResponse(foundRecord);

      res.json({ success: true, provider: publicFieldsOnly });
    } catch (err: any) {
      console.error('Error fetching public provider:', err);
      res.status(500).json({ success: false, error: err?.message || 'Error fetching provider details.' });
    }
  });

  // Serve Prerendered Static Pages for /uc/:slug
  app.get('/uc/:slug', async (req, res) => {
    try {
      const { slug } = req.params;
      const ucZone = findUcBySlug(slug);
      if (!ucZone) {
        return res.status(404).send('Union Council node not found in Gujranwala regional database.');
      }
      const appUrl = process.env.APP_URL || 'https://shafishifa.com';
      const html = await renderUcStaticPage(firestoreDb, ucZone, appUrl);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (err: any) {
      console.error('Error rendering UC static page:', err);
      res.status(500).send('Error loading UC static page.');
    }
  });

  app.get(['/d/*', '/doctor-tayyab-arif-butt', '/doctor-*'], (req, res, next) => {
    if (process.env.NODE_ENV === 'production') {
      const distPath = path.join(process.cwd(), 'dist');
      return res.sendFile(path.join(distPath, 'index.html'));
    }
    next();
  });
}
