import type { Messages } from "../types";
import admin from "./admin";
import auth from "./auth";
import common from "./common";
import customer from "./customer";
import flow from "./flow";
import join from "./join";
import operator from "./operator";
import server from "./server";

export const messages: Messages = { ...common, ...customer, ...flow, ...auth, ...operator, ...admin, ...join, ...server };
