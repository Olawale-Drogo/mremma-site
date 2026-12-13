export type ProjectData = {
  title: string;
  description: string;
  category: string;
  tags: string[];
  image: string | null;
  featured: boolean;
  featuredOrder: number | null;
  published: boolean;
};

export type ProjectUpdateData = Partial<ProjectData>;

type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

const allowedFields = new Set([
  "title",
  "description",
  "category",
  "tags",
  "image",
  "featured",
  "featuredOrder",
  "published",
]);

function parseString(
  value: unknown,
  field: string,
  maxLength: number,
  minimumLength = 1
): ValidationResult<string> {
  if (typeof value !== "string") {
    return { success: false, error: `${field} must be a string` };
  }

  const trimmed = value.trim();
  if (trimmed.length < minimumLength || trimmed.length > maxLength) {
    return {
      success: false,
      error: `${field} must be between ${minimumLength} and ${maxLength} characters`,
    };
  }

  return { success: true, data: trimmed };
}

function parseTags(value: unknown): ValidationResult<string[]> {
  if (!Array.isArray(value) || value.length > 20) {
    return { success: false, error: "Tags must be an array of up to 20 items" };
  }

  const tags: string[] = [];
  for (const tag of value) {
    if (typeof tag !== "string") {
      return { success: false, error: "Each tag must be a string" };
    }

    const trimmed = tag.trim();
    if (!trimmed || trimmed.length > 40) {
      return { success: false, error: "Tags must be between 1 and 40 characters" };
    }
    tags.push(trimmed);
  }

  return { success: true, data: [...new Set(tags)] };
}

function parseImage(value: unknown): ValidationResult<string | null> {
  if (value === null || value === "") {
    return { success: true, data: null };
  }

  if (typeof value !== "string" || value.length > 2048) {
    return { success: false, error: "Image must be a valid HTTP or HTTPS URL" };
  }

  try {
    const url = new URL(value);
    if (
      (url.protocol !== "http:" && url.protocol !== "https:") ||
      url.username ||
      url.password
    ) {
      return { success: false, error: "Image must be a valid HTTP or HTTPS URL" };
    }
    return { success: true, data: url.toString() };
  } catch {
    return { success: false, error: "Image must be a valid HTTP or HTTPS URL" };
  }
}

function parseBoolean(value: unknown, field: string): ValidationResult<boolean> {
  if (typeof value !== "boolean") {
    return { success: false, error: `${field} must be true or false` };
  }
  return { success: true, data: value };
}

function parseFeaturedOrder(value: unknown): ValidationResult<number | null> {
  if (value === null) {
    return { success: true, data: null };
  }
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > 100000
  ) {
    return {
      success: false,
      error: "Featured order must be a positive whole number",
    };
  }
  return { success: true, data: value };
}

export function validateProjectData(
  input: unknown
): ValidationResult<ProjectData>;
export function validateProjectData(
  input: unknown,
  partial: true
): ValidationResult<ProjectUpdateData>;
export function validateProjectData(
  input: unknown,
  partial = false
): ValidationResult<ProjectData | ProjectUpdateData> {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { success: false, error: "Project data must be an object" };
  }

  const body = input as Record<string, unknown>;
  const keys = Object.keys(body);
  const unknownField = keys.find((key) => !allowedFields.has(key));
  if (unknownField) {
    return { success: false, error: `Unknown project field: ${unknownField}` };
  }
  if (partial && keys.length === 0) {
    return { success: false, error: "Provide at least one field to update" };
  }

  const data: ProjectUpdateData = {};
  const requiredFields = ["title", "description", "category", "tags"];
  if (!partial) {
    for (const field of requiredFields) {
      if (!(field in body)) {
        return { success: false, error: `${field} is required` };
      }
    }
  }

  if ("title" in body) {
    const value = parseString(body.title, "Title", 120, 2);
    if (!value.success) return value;
    data.title = value.data;
  }
  if ("description" in body) {
    const value = parseString(body.description, "Description", 5000, 10);
    if (!value.success) return value;
    data.description = value.data;
  }
  if ("category" in body) {
    const value = parseString(body.category, "Category", 80);
    if (!value.success) return value;
    data.category = value.data;
  }
  if ("tags" in body) {
    const value = parseTags(body.tags);
    if (!value.success) return value;
    data.tags = value.data;
  }
  if ("image" in body) {
    const value = parseImage(body.image);
    if (!value.success) return value;
    data.image = value.data;
  }
  if ("featured" in body) {
    const value = parseBoolean(body.featured, "Featured");
    if (!value.success) return value;
    data.featured = value.data;
  }
  if ("featuredOrder" in body) {
    const value = parseFeaturedOrder(body.featuredOrder);
    if (!value.success) return value;
    data.featuredOrder = value.data;
  }
  if ("published" in body) {
    const value = parseBoolean(body.published, "Published");
    if (!value.success) return value;
    data.published = value.data;
  }

  if (partial) {
    return { success: true, data };
  }

  return {
    success: true,
    data: {
      title: data.title!,
      description: data.description!,
      category: data.category!,
      tags: data.tags!,
      image: data.image ?? null,
      featured: data.featured ?? false,
      featuredOrder: data.featuredOrder ?? null,
      published: data.published ?? false,
    },
  };
}
