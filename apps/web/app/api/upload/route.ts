import { NextResponse } from "next/server"

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]

interface ImgbbResponse {
  success?: boolean
  data?: {
    url?: string
  }
  error?: {
    message?: string
  }
}

function errorResponse(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status })
}

export async function POST(request: Request): Promise<NextResponse> {
  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return errorResponse("Please choose an image file to upload.", 400)
  }

  const file = formData.get("file")
  if (!(file instanceof File)) {
    return errorResponse("Please choose an image file to upload.", 400)
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return errorResponse("Please upload a JPG, PNG, or WebP image.", 400)
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return errorResponse("Profile photo must be 5MB or smaller.", 400)
  }

  const apiKey = process.env.IMGBB_API_KEY
  if (!apiKey) {
    return errorResponse(
      "Photo upload is not configured yet. Remove the photo to continue, or add IMGBB_API_KEY.",
      501
    )
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const uploadBody = new FormData()
  uploadBody.append("key", apiKey)
  uploadBody.append("image", buffer.toString("base64"))

  let imgbbData: ImgbbResponse
  try {
    const response = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: uploadBody,
    })
    imgbbData = (await response.json()) as ImgbbResponse
    if (!response.ok || !imgbbData.data?.url) {
      return errorResponse(
        "Photo upload failed. Please try again, or remove the photo to continue.",
        502
      )
    }
  } catch {
    return errorResponse(
      "Photo upload failed. Please try again, or remove the photo to continue.",
      502
    )
  }

  return NextResponse.json({ url: imgbbData.data.url })
}
