import {
  ref,
  uploadBytesResumable,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  uploadString,
} from "firebase/storage";
import { storage } from "@/firebase/config";

export type UploadProgressCallback = (progress: number) => void;

export async function uploadBookPDF(
  file: File,
  bookId: string,
  onProgress?: UploadProgressCallback
): Promise<string> {
  const storageRef = ref(storage, `books/${bookId}/file.pdf`);
  const uploadTask = uploadBytesResumable(storageRef, file);

  return new Promise((resolve, reject) => {
    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(progress);
      },
      reject,
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(url);
        } catch (error) {
          reject(error);
        }
      }
    );
  });
}

export async function uploadCoverImage(
  file: File,
  bookId: string,
  onProgress?: UploadProgressCallback
): Promise<string> {
  const storageRef = ref(storage, `books/${bookId}/cover`);
  
  // Set immediate progress to 50% for UX, then 100% when done since we are bypassing the buggy resumable task
  onProgress?.(50);
  await uploadBytes(storageRef, file);
  onProgress?.(100);
  
  return getDownloadURL(storageRef);
}

export async function uploadBookDetails(
  details: any,
  bookId: string
): Promise<string> {
  const storageRef = ref(storage, `books/${bookId}/details.json`);
  const jsonString = JSON.stringify(details, null, 2);
  await uploadString(storageRef, jsonString, "raw", { contentType: "application/json" });
  return getDownloadURL(storageRef);
}

export async function deleteBookFiles(bookId: string): Promise<void> {
  try {
    await deleteObject(ref(storage, `books/${bookId}/file.pdf`));
  } catch {}
  try {
    await deleteObject(ref(storage, `books/${bookId}/cover`));
  } catch {}
  try {
    await deleteObject(ref(storage, `books/${bookId}/details.json`));
  } catch {}
}
