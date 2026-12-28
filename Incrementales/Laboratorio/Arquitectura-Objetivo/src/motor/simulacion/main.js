import "drag-drop-touch";
import "./shims";
import "./merge-globals";
import { browserCheck, init } from "./game";
import { DEV } from "../../adaptadores/plataforma/src/env.js";
import { watchLatestCommit } from "../../adaptadores/plataforma/src/commit-watcher.js";

if (browserCheck()) init();
if (DEV) watchLatestCommit();
