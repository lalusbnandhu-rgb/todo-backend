import { Schema, model, Document, Types } from "mongoose";
export interface ITodo extends Document {
    title: string;
    completed: boolean;
    userId: Types.ObjectId;   // 🔹 reference to the user who owns this todo
    createdAt: Date;
    updatedAt: Date;
}
const todoSchema = new Schema<ITodo>(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },
        completed: {
            type: Boolean,
            default: false,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",        // 🔹 assumes you have a User model
            required: true,
            index: true,
        },
    },
    { timestamps: true });

const Todo = model<ITodo>("Todo", todoSchema);
export default Todo;