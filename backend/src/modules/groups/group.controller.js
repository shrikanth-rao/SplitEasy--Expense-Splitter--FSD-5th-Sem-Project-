import { Group } from "./group.model.js";
import { User } from "../auth/user.model.js";

export const createGroup = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) {
      res.status(400);
      throw new Error("Group name is required");
    }

    const group = await Group.create({
      name,
      createdBy: req.user._id,
      members: [req.user._id],
    });

    const populated = await group.populate("members", "name email");
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

export const getMyGroups = async (req, res, next) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate("members", "name email")
      .sort({ updatedAt: -1 });

    res.json(groups);
  } catch (error) {
    next(error);
  }
};

export const getGroupById = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id).populate("members", "name email");
    if (!group) {
      res.status(404);
      throw new Error("Group not found");
    }

    const isMember = group.members.some(
      (m) => m._id.toString() === req.user._id.toString()
    );
    if (!isMember) {
      res.status(403);
      throw new Error("Access denied: not a member of this group");
    }

    res.json(group);
  } catch (error) {
    next(error);
  }
};

export const addMemberByEmail = async (req, res, next) => {
  try {
    const { email } = req.body;
    const group = await Group.findById(req.params.id);
    if (!group) {
      res.status(404);
      throw new Error("Group not found");
    }

    const userToAdd = await User.findOne({ email: email?.toLowerCase().trim() });
    if (!userToAdd) {
      res.status(404);
      throw new Error("No registered user found with that email");
    }

    if (group.members.includes(userToAdd._id)) {
      res.status(400);
      throw new Error("User is already in this group");
    }

    group.members.push(userToAdd._id);
    await group.save();

    const updated = await group.populate("members", "name email");
    res.json(updated);
  } catch (error) {
    next(error);
  }
};