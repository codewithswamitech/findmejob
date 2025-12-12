import enum


class ImageStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class AspectRatio(str, enum.Enum):
    SQUARE_1_1 = "1:1"
    LANDSCAPE_16_9 = "16:9"
    PORTRAIT_9_16 = "9:16"
    LANDSCAPE_4_3 = "4:3"
    PORTRAIT_3_4 = "3:4"


class StylePreset(str, enum.Enum):
    PHOTOGRAPHIC = "photographic"
    DIGITAL_ART = "digital-art"
    ILLUSTRATION = "illustration"
    CINEMATIC = "cinematic"
    MINIMALIST = "minimalist"
    CORPORATE = "corporate"


class PromptStatus(str, enum.Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"
