import mongoose from "mongoose";

const { Schema } = mongoose;

// Use machine-safe action codes; frontend maps to readable labels
const allowedActions = [
  "issue_acknowledged",
  "team_dispatched",
  "work_started",
  "materials_procured",
  "site_inspected",
  "work_paused_rain_or_material_shortage",
  "waiting_other_department_approval",
  "field_staff_assigned",
  "work_order_generated",
  "issue_resolved",
];

const ActionLogSchema = new Schema(
  {
    problemId: {
      type: Schema.Types.ObjectId,
      ref: "Problem",
      required: true,
      index: true,
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    actionType: {
      type: String,
      enum: allowedActions,
      required: true,
    },
    actionDescription: { type: String, required: true, trim: true },
    problemStatus: {
      type: String,
      enum: ["initial", "acknowledged", "in_progress", "resolved"],
      required: true,
    },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const ActionLog =
  mongoose.models.ActionLog || mongoose.model("ActionLog", ActionLogSchema);
export { allowedActions };
export default ActionLog;
