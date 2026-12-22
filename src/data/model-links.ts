// The makers' own pages for the models picked on /models/: the model page, the API prices and, where the maker
// published one, its own video. Every address was opened and checked on 2026-12-21; a missing video means
// the maker has none on its own channel. The videos load from youtube-nocookie.com only after a click.
export interface MakerLinks { page: string; pricing: string; video?: { id: string; title: string; by: string } }
export const MODEL_LINKS: Record<string, MakerLinks> = {
  "GPT Image 2.5 Sunburst": {
    "page": "https://openai.com/index/introducing-chatgpt-images-2-5/",
    "pricing": "https://developers.openai.com/api/docs/pricing",
    "video": {
      "id": "A7MSwdXj86k",
      "title": "Introducing GPT-Image-2.5 in the API",
      "by": "OpenAI"
    }
  },
  "GPT Image 2.6 Flare": {
    "page": "https://openai.com/index/introducing-images-2-6/",
    "pricing": "https://developers.openai.com/api/docs/pricing",
    "video": {
      "id": "9ZxCOHkfn_8",
      "title": "GPT-Image-2.6: Faster image generation with Flare and Sunburst",
      "by": "OpenAI"
    }
  },
  "Muse Image 2": {
    "page": "https://research.meta.ai/blog/muse-video2-and-image2",
    "pricing": "https://dev.meta.ai/docs/pricing-rate-limits"
  },
  "Muse Video 2": {
    "page": "https://research.meta.ai/blog/muse-video2-and-image2",
    "pricing": "https://dev.meta.ai/docs/pricing-rate-limits"
  },
  "Gemini Omni 1.2 Flash": {
    "page": "https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/",
    "pricing": "https://aistudio.google.com/docs/pricing"
  },
  "Qwen Audio 3.1 TTS": {
    "page": "https://www.alibabacloud.com/help/en/model-studio/qwen-audio-3-1-tts-flash",
    "pricing": "https://www.alibabacloud.com/help/en/model-studio/model-pricing"
  },
  "MOSS TTS 2.0 Pro": {
    "page": "https://platform.moss.cn/docs/models/moss-tts-2.0-pro-preview",
    "pricing": "https://platform.moss.cn/pricing"
  },
  "GPT-6.3 Astra": {
    "page": "https://openai.com/index/introducing-gpt-6-3-astra/",
    "pricing": "https://developers.openai.com/api/docs/pricing",
    "video": {
      "id": "DqJv5m-Tr6s",
      "title": "Introducing GPT-6.3 Astra",
      "by": "OpenAI"
    }
  },
  "Gemini 4 Carbon": {
    "page": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-carbon/",
    "pricing": "https://aistudio.google.com/docs/pricing",
    "video": {
      "id": "Cxf3AVX8_7I",
      "title": "Underwater Atlantis Scene in Three.js: Gemini 4 Carbon",
      "by": "Google"
    }
  },
  "Gemini 3.8 Flash": {
    "page": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/3-8-flash-and-3-8-flash-cyber/",
    "pricing": "https://aistudio.google.com/docs/pricing"
  },
  "Gemini 4 Argon": {
    "page": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/",
    "pricing": "https://cloud.google.com/model-garden/pricing",
    "video": {
      "id": "jwmfyguADXc",
      "title": "Start Building with Gemini 4 Argon",
      "by": "Google Gemini"
    }
  },
  "Claude Opus 5.6": {
    "page": "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6",
    "pricing": "https://platform.claude.com/docs/en/about-claude/pricing"
  },
  "Claude Sonnet 5.6": {
    "page": "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6",
    "pricing": "https://platform.claude.com/docs/en/about-claude/pricing"
  },
  "Claude Fable 5.2": {
    "page": "https://www.anthropic.com/claude-fable-and-mythos-5-2",
    "pricing": "https://platform.claude.com/docs/en/about-claude/pricing",
    "video": {
      "id": "6a1QSJlsYpU",
      "title": "Introducing Claude Fable 5.2",
      "by": "Claude"
    }
  },
  "GPT-6.2 Sol": {
    "page": "https://openai.com/index/introducing-gpt-6-2-astra-sol/",
    "pricing": "https://developers.openai.com/api/docs/pricing",
    "video": {
      "id": "C1zYX5jwqq4",
      "title": "GPT-6.2 Astra and GPT-6.2 Sol—Models built for the real world",
      "by": "OpenAI"
    }
  },
  "Mistral 5 Nano": {
    "page": "https://mistral.ai/news/mistral-5/",
    "pricing": "https://docs.mistral.ai/inference/pricing"
  },
  "Claude Sonnet 5.5": {
    "page": "https://www.anthropic.com/claude-sonnet-5-5",
    "pricing": "https://platform.claude.com/docs/en/about-claude/pricing",
    "video": {
      "id": "s5nkj-L2vAw",
      "title": "Introducing Claude Sonnet 5.5",
      "by": "Claude"
    }
  },
  "Qwen4 Max": {
    "page": "https://qwen.ai/blog?id=qwen4-max",
    "pricing": "https://www.alibabacloud.com/help/en/model-studio/model-pricing",
    "video": {
      "id": "ipzU4rw5QUg",
      "title": "Qwen4 Max for Enterprise",
      "by": "Alibaba Cloud"
    }
  },
  "Muse Ember 1.1": {
    "page": "https://research.meta.ai/blog/muse-ember-1-1",
    "pricing": "https://dev.meta.ai/docs/pricing-rate-limits"
  },
  "Muse Glimmer 1.5": {
    "page": "https://research.meta.ai/blog/muse-glimmer-1-5",
    "pricing": "https://dev.meta.ai/docs/pricing-rate-limits"
  },
  "Gemini 4 Neon": {
    "page": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/",
    "pricing": "https://aistudio.google.com/docs/pricing",
    "video": {
      "id": "wr_RP850CIY",
      "title": "What Googlers built with Gemini 4 Neon",
      "by": "Google for Developers"
    }
  },
  "Gemini 4 Hydrogen": {
    "page": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/",
    "pricing": "https://aistudio.google.com/docs/pricing",
    "video": {
      "id": "oh8AyMFU5S8",
      "title": "Build Interactive 3D Visualizers with Gemini 4 Hydrogen",
      "by": "Google Gemini"
    }
  },
  "DeepSeek V4.1 Flash": {
    "page": "https://deepseek.com/en/news/deepseek-v4-1-flash/",
    "pricing": "https://api-docs.deepseek.com/quick_start/pricing/"
  }
};
