import mongoose from "mongoose";

const testCaseSchema = new mongoose.Schema({
    input: { type: String, required: true },
    output: { type: String, required: true },
}, { _id: false });

const problemSchema = new mongoose.Schema({
    serialNo: { type: Number, unique: true },
    problemName: { type: String, required: true },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
    description: { type: String, required: true },
    note: { type: String },
    inputFormat: { type: String },
    outputFormat: { type: String },
    constraints: { type: String },
    tags: { type: [String], default: [] },

    examples: [{ // shown to user on problem page
        input: String,
        output: String,
        explanation: String,
    }],

    hiddenTestCases: {  // used by judge only, never sent to frontend
        type: [testCaseSchema],
        select: false,
        default: [],
    },

    timeLimit: { type: Number, default: 2000 },    // ms
    memoryLimit: { type: Number, default: 256 },   // MB

    accepted: { type: Number, default: 0 },
    tried: { type: Number, default: 0 },

    isPotd: { type: Boolean, default: false },
    editorial: { type: String },
});

problemSchema.virtual("acceptanceRate").get(function () {
    if (!this.tried) return "0%";
    return ((this.accepted / this.tried) * 100).toFixed(1) + "%";
});

const Problem = mongoose.models.Problem || mongoose.model("Problem", problemSchema);
export default Problem;