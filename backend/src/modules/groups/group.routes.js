import express from "express";
import { protect } from "../../middleware/auth.middleware.js";
import {
  createGroup,
  getMyGroups,
  getGroupById,
  addMemberByEmail,
} from "./group.controller.js";

const router = express.Router();

router.use(protect); // Protect all group routes

router.route("/").post(createGroup).get(getMyGroups);
router.get("/:id", getGroupById);
router.post("/:id/members", addMemberByEmail);

export default router;