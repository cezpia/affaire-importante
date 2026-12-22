/**
 * Le papier déchiré du jeu : généré une seule fois, partagé par la fouille de
 * la poubelle et par le puzzle.
 */

import { PAPER_CONFIG } from "./config.js";
import { installPaperDefs } from "./pieceView.js";
import { createTornPaper } from "./tornPaper.js";

export const paper = createTornPaper(PAPER_CONFIG);

installPaperDefs(paper);
