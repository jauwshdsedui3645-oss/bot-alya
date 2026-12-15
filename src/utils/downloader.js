const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");

const projectRoot = path.resolve(__dirname, "..", "..");
const ytDlpPath = fs.existsSync(path.join(projectRoot, "yt-dlp.exe"))
  ? path.join(projectRoot, "yt-dlp.exe")
  : "yt-dlp";

const MAX_DURATION_SECONDS = 3600;

function runYtDlp(args) {
  return new Promise((resolve, reject) => {
    execFile(
      ytDlpPath,
      args,
      { windowsHide: true, maxBuffer: 1024 * 1024 * 30 },
      (err, stdout, stderr) => {
        if (err) {
          return reject(new Error(stderr || err.message));
        }
        resolve(stdout);
      }
    );
  });
}

async function downloadYouTubeAudio(youtubeUrl) {
  const tempId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const outTemplate = path.join(os.tmpdir(), `alya_aud_${tempId}.%(ext)s`);
  const expectedMp3 = path.join(os.tmpdir(), `alya_aud_${tempId}.mp3`);

  try {
    await runYtDlp([
      "--no-playlist",
      "--no-warnings",
      "--ffmpeg-location",
      projectRoot,
      "-x",
      "--audio-format",
      "mp3",
      "--audio-quality",
      "128K",
      "-o",
      outTemplate,
      youtubeUrl,
    ]);

    if (!fs.existsSync(expectedMp3)) {
      throw new Error("No se generó el archivo MP3.");
    }

    return fs.readFileSync(expectedMp3);
  } finally {
    if (fs.existsSync(expectedMp3)) {
      try {
        fs.unlinkSync(expectedMp3);
      } catch (_) {}
    }
  }
}

async function downloadTikTokVideo(tiktokUrl) {
  const tempId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const outputPath = path.join(os.tmpdir(), `alya_tt_${tempId}.mp4`);

  try {
    const stdout = await runYtDlp([
      "--no-playlist",
      "--no-warnings",
      "--print-json",
      "--match-filter",
      `duration <= ${MAX_DURATION_SECONDS}`,
      "-f",
      "b[ext=mp4]/b",
      "-o",
      outputPath,
      tiktokUrl,
    ]);

    const jsonLine = stdout
      .trim()
      .split("\n")
      .reverse()
      .find((line) => line.startsWith("{"));

    const info = jsonLine ? JSON.parse(jsonLine) : {};

    if (Number(info.duration || 0) > MAX_DURATION_SECONDS || !fs.existsSync(outputPath)) {
      const err = new Error("VIDEO_TOO_LONG");
      err.code = "VIDEO_TOO_LONG";
      throw err;
    }

    const buffer = fs.readFileSync(outputPath);
    return { buffer, info };
  } finally {
    if (fs.existsSync(outputPath)) {
      try {
        fs.unlinkSync(outputPath);
      } catch (_) {}
    }
  }
}

module.exports = {
  downloadYouTubeAudio,
  downloadTikTokVideo,
  MAX_DURATION_SECONDS,
};
