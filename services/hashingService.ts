// Function to read a file as an ArrayBuffer
const readFileAsArrayBuffer = (file: File): Promise<ArrayBuffer> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to read file as ArrayBuffer."));
      }
    };
    reader.onerror = (error) => {
      reject(error);
    };
    reader.readAsArrayBuffer(file);
  });
};

// Function to convert an ArrayBuffer to a hex string
const bufferToHex = (buffer: ArrayBuffer): string => {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};

/**
 * Generates a SHA-256 hash for a given file.
 * @param file The file to hash.
 * @returns A promise that resolves with the hex-encoded hash string.
 */
export const generateHash = async (file: File): Promise<string> => {
  try {
    const buffer = await readFileAsArrayBuffer(file);
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    return bufferToHex(hashBuffer);
  } catch (error) {
    console.error("Error generating file hash:", error);
    throw new Error("Could not generate a unique identifier for the poster.");
  }
};
