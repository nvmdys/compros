/** Hook judul tab browser — otomatis set <title> sesuai halaman aktif. */

import { useEffect } from 'react';

const JUDUL_DASAR = 'Garuda Farm — Peternakan Berkualitas Sejak 2012';

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Garuda Farm` : JUDUL_DASAR;
    return () => { document.title = JUDUL_DASAR; };
  }, [title]);
}
