// lenses/index.js -- every LENS (docs/welle-design.md "A choice and its lenses"), in the order of their tabs. A lens is
//   { id, label, icon, find(choice) -> [subject], show(subject, stage) -> stop?, facts?(subject) -> Node }
// find is a lookup (it runs at every choice); show draws only when its tab is open; facts are its lines at the bottom.
import picture from "./picture.js";
import molecule from "./molecule.js";
import element from "./element.js";
import particle from "./particle.js";
import model from "./model.js";
import place from "./place.js";
import figure from "./figure.js";
import graph from "./graph.js";
import compare from "./compare.js";
import table from "./table.js";
import topic from "./topic.js";
import body from "./body.js";
import taxon from "./taxon.js";
import kin from "./kin.js";
import family from "./family.js";
import flow from "./flow.js";
import time from "./time.js";

export const LENSES = [picture, molecule, element, particle, model, place, figure, graph, compare, table, topic, body, taxon, kin, family, flow, time];
