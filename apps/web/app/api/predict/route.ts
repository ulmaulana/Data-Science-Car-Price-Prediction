import { spawn } from "node:child_process";
import path from "node:path";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getFeatureConfig, getModelMetadata } from "@/lib/data";
import { buildPredictionSchema } from "@/lib/schema";

function runPythonPrediction(scriptPath: string, pythonBin: string, payload: unknown): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(pythonBin, [scriptPath, "--stdio"], {
      cwd: process.cwd(),
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    const timeout = setTimeout(() => {
      child.kill();
      reject(new Error("Prediction request timed out."));
    }, 30000);

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timeout);
      if (code === 0) {
        resolve(stdout);
        return;
      }
      reject(new Error(stderr || `Python prediction failed with exit code ${code}.`));
    });
    child.stdin.write(JSON.stringify(payload));
    child.stdin.end();
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const metadata = getModelMetadata();
    const schema = buildPredictionSchema(getFeatureConfig(), metadata);
    const payload = schema.parse(body);

    const scriptPath = path.join(process.cwd(), "api", "predict.py");
    const pythonBin = process.env.PYTHON_BIN ?? (process.platform === "win32" ? "python" : "python3");
    const stdout = await runPythonPrediction(scriptPath, pythonBin, payload);

    const parsed = JSON.parse(stdout);
    return NextResponse.json(parsed, { status: parsed.success ? 200 : 400 });
  } catch (error) {
    const message =
      error instanceof ZodError
        ? error.issues.map((issue) => issue.message).join(" ")
        : error instanceof Error
          ? error.message
          : "Invalid input payload";

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 400 },
    );
  }
}
