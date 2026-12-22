/**
 * Réglages du papier déchiré (fouille de la poubelle + puzzle).
 *
 * TOUT s'adapte à ces valeurs : pour changer le nombre de morceaux, modifier
 * `cols` et `rows` (nombre de morceaux = cols × rows). Les bords déchirés, la
 * brochure, la fouille et le puzzle sont générés à partir de là.
 *
 *   6 morceaux  -> cols: 3, rows: 2   (réglage actuel)
 *   4 morceaux  -> cols: 2, rows: 2
 *   9 morceaux  -> cols: 3, rows: 3
 *   12 morceaux -> cols: 4, rows: 3
 */
export const PAPER_CONFIG = {
    cols: 3,
    rows: 2,
    cellWidth: 200,    // taille d'un morceau dans le dessin d'origine (unités du SVG)
    cellHeight: 200,
    seed: 4128         // change la forme des déchirures (même graine = mêmes déchirures)
};
