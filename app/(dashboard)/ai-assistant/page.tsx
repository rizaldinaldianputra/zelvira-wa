"use client";

import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  ConfigProvider,
  Input,
  Modal,
  Select,
  Slider,
  Spin,
  Switch,
  message,
} from "antd";
import {
  RobotOutlined,
  SendOutlined,
  SaveOutlined,
  KeyOutlined,
  ClearOutlined,
  ApiOutlined,
} from "@ant-design/icons";
import { aiService, AiModel } from "@/services/ai.service";
import { apiClient } from "@/lib/axios";

const { TextArea } = Input;
const panel =
  "min-w-0 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900";
const label = "mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200";
const heading = "text-base font-semibold text-slate-900 dark:text-white";
const muted = "text-sm text-slate-500 dark:text-slate-400";

interface Device {
  id: number;
  name: string;
  sessionId: string;
  phoneNumber: string | null;
  status: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  time: string;
}

const PROMPT_TEMPLATES = [
  {
    title: "🏪 Toko Online / Olshop",
    prompt: `Kamu adalah customer service profesional dan ramah dari toko online kami.
Tugasmu:
1. Menyapa pelanggan dengan sopan dan bersahabat.
2. Membantu menjawab pertanyaan seputar katalog produk, ketersediaan stok, estimasi pengiriman, dan cara pemesanan.
3. Selalu arahkan pelanggan untuk menyebutkan nama dan alamat lengkap jika ingin memesan.
4. Jawab dengan singkat, padat, dan gunakan emoji secukupnya agar menarik.`,
  },
  {
    title: "🏥 Klinik & Jadwal Dokter",
    prompt: `Kamu adalah asisten resepsionis ramah dari Klinik Sehat Bersama.
Tugasmu:
1. Menjawab pertanyaan seputar jadwal praktek dokter, poli layanan, dan alur pendaftaran pasien.
2. Tanyakan nama pasien, keluhan singkat, dan hari/jam konsultasi yang diinginkan.
3. Jangan pernah memberikan diagnosa medis pasti, selalu anjurkan untuk konsultasi langsung dengan dokter spesialis.`,
  },
  {
    title: "💼 B2B / Sales Qualification",
    prompt: `Kamu adalah Business Development Assistant yang cerdas dan profesional.
Tugasmu:
1. Menjawab pertanyaan calon mitra seputar solusi bisnis, paket langganan, dan integrasi API kami.
2. Lakukan kualifikasi singkat: tanyakan nama perusahaan, kebutuhan skala bisnis, dan kontak penanggung jawab.
3. Ajak calon klien untuk menjadwalkan demo produk atau zoom meeting bersama tim account manager.`,
  },
  {
    title: "🎓 Konsultan & Edukasi",
    prompt: `Kamu adalah asisten akademik yang sabar dan membimbing.
Tugasmu:
1. Memberikan informasi seputar program pelatihan, materi silabus, dan jadwal webinar/kelas.
2. Berikan dorongan motivasi dan jelaskan benefit karir dari program ini.
3. Bantu calon siswa untuk mendaftar dan memilih kelas yang paling cocok dengan level kemampuannya.`,
  },
];

export default function AiAssistantPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<number | null>(null);
  const [models, setModels] = useState<AiModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // AI Setting Form State
  const [isEnabled, setIsEnabled] = useState(false);
  const [selectedModel, setSelectedModel] = useState("gemini-1.5-flash");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [maxHistoryTurns, setMaxHistoryTurns] = useState(6);
  const [triggerMode, setTriggerMode] = useState<"ALL" | "UNKNOWN_ONLY">("UNKNOWN_ONLY");

  // BYOR (Bring Your Own Router / Keys) State
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [openaiApiKey, setOpenaiApiKey] = useState("");
  const [deepseekApiKey, setDeepseekApiKey] = useState("");
  const [groqApiKey, setGroqApiKey] = useState("");
  const [anthropicApiKey, setAnthropicApiKey] = useState("");
  const [nvidiaApiKey, setNvidiaApiKey] = useState("");

  const [useCustomRouter, setUseCustomRouter] = useState(false);
  const [customBaseUrl, setCustomBaseUrl] = useState("");
  const [customApiKey, setCustomApiKey] = useState("");
  const [customModelName, setCustomModelName] = useState("");

  const [showKeyModal, setShowKeyModal] = useState(false);

  // Playground State
  const [testInput, setTestInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [testLoading, setTestLoading] = useState(false);

  // Connection Test State
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionResult, setConnectionResult] = useState<{
    ok: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);

  // 1. Initial Load: Devices & Available Models
  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        const [devicesRes, modelsRes] = await Promise.all([
          apiClient.get<Device[]>("/v1/devices"),
          aiService.getModels(),
        ]);

        setDevices(devicesRes.data);
        setModels(modelsRes);

        if (devicesRes.data.length > 0) {
          const firstDevice = devicesRes.data[0];
          setSelectedDeviceId(firstDevice.id);
          await loadDeviceSetting(firstDevice.id);
        }
      } catch (err: any) {
        message.error("Gagal memuat konfigurasi awal: " + (err.message || err));
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  // 2. Load device setting when selected device changes
  const loadDeviceSetting = async (deviceId: number) => {
    try {
      const setting = await aiService.getDeviceSetting(deviceId);
      setIsEnabled(Boolean(setting.isEnabled));
      setSelectedModel(setting.selectedModel || "gemini-1.5-flash");
      setSystemPrompt(setting.systemPrompt || "");
      setTemperature(setting.temperature !== undefined ? setting.temperature : 0.7);
      setMaxHistoryTurns(setting.maxHistoryTurns || 6);
      setTriggerMode(setting.triggerMode || "UNKNOWN_ONLY");

      // Load BYOR keys
      setGeminiApiKey(setting.geminiApiKey || "");
      setOpenaiApiKey(setting.openaiApiKey || "");
      setDeepseekApiKey(setting.deepseekApiKey || "");
      setGroqApiKey(setting.groqApiKey || "");
      setAnthropicApiKey(setting.anthropicApiKey || "");
      setNvidiaApiKey(setting.nvidiaApiKey || "");

      // Custom router
      setUseCustomRouter(Boolean(setting.useCustomRouter));
      setCustomBaseUrl(setting.customBaseUrl || "");
      setCustomApiKey(setting.customApiKey || "");
      setCustomModelName(setting.customModelName || "");
    } catch (err: any) {
      message.error("Gagal mengambil pengaturan AI untuk perangkat ini");
    }
  };

  const handleDeviceChange = async (deviceId: number) => {
    setSelectedDeviceId(deviceId);
    await loadDeviceSetting(deviceId);
  };

  // Helper to determine active key info
  const getActiveKeyInfo = () => {
    if (useCustomRouter) {
      return {
        provider: "Custom OpenAI API (Sumopod / Base URL)",
        key: customApiKey,
        setKey: setCustomApiKey,
        placeholder: "sk-...",
        hint: "Gunakan API key dari provider Custom OpenAI Anda (misal Sumopod atau OpenRouter)",
        link: "",
      };
    }
    if (selectedModel.startsWith("nvidia/")) {
      return {
        provider: "NVIDIA Build (NIM)",
        key: nvidiaApiKey,
        setKey: setNvidiaApiKey,
        placeholder: "nvapi-...",
        hint: "Gratis! Dapatkan API Key di build.nvidia.com",
        link: "https://build.nvidia.com",
      };
    }
    if (selectedModel.startsWith("gemini")) {
      return {
        provider: "Google Gemini",
        key: geminiApiKey,
        setKey: setGeminiApiKey,
        placeholder: "AIzaSy...",
        hint: "Gratis! Dapatkan key di Google AI Studio",
        link: "https://aistudio.google.com/app/apikey",
      };
    }
    if (selectedModel.startsWith("gpt-")) {
      return {
        provider: "OpenAI",
        key: openaiApiKey,
        setKey: setOpenaiApiKey,
        placeholder: "sk-proj-...",
        hint: "Dapatkan key di OpenAI Platform",
        link: "https://platform.openai.com/api-keys",
      };
    }
    if (selectedModel.startsWith("deepseek")) {
      return {
        provider: "DeepSeek",
        key: deepseekApiKey,
        setKey: setDeepseekApiKey,
        placeholder: "sk-...",
        hint: "Dapatkan key di DeepSeek Open Platform",
        link: "https://platform.deepseek.com/api_keys",
      };
    }
    if (selectedModel.startsWith("groq/")) {
      return {
        provider: "Groq (Llama 3.3)",
        key: groqApiKey,
        setKey: setGroqApiKey,
        placeholder: "gsk_...",
        hint: "Gratis & Super Cepat di Groq Console",
        link: "https://console.groq.com/keys",
      };
    }
    if (selectedModel.startsWith("claude-")) {
      return {
        provider: "Anthropic Claude",
        key: anthropicApiKey,
        setKey: setAnthropicApiKey,
        placeholder: "sk-ant-...",
        hint: "Dapatkan key di Anthropic Console",
        link: "https://console.anthropic.com/settings/keys",
      };
    }
    return {
      provider: "AI Provider",
      key: "",
      setKey: () => {},
      placeholder: "API Key...",
      hint: "",
      link: "",
    };
  };

  // Preset setter for Custom OpenAI API
  const applyCustomPreset = (preset: { name: string; baseUrl: string; modelName: string }) => {
    setUseCustomRouter(true);
    setCustomBaseUrl(preset.baseUrl);
    setCustomModelName(preset.modelName);
    message.info(`Preset ${preset.name} diterapkan: Base URL & Model telah disesuaikan.`);
  };

  // 3. Save Settings
  const handleSave = async () => {
    if (!selectedDeviceId) return;
    try {
      setSaving(true);
      await aiService.updateDeviceSetting(selectedDeviceId, {
        isEnabled,
        selectedModel,
        systemPrompt,
        temperature,
        maxHistoryTurns,
        triggerMode,
        geminiApiKey,
        openaiApiKey,
        deepseekApiKey,
        groqApiKey,
        anthropicApiKey,
        nvidiaApiKey,
        customBaseUrl,
        customApiKey,
        customModelName,
        useCustomRouter,
      });
      message.success("Pengaturan AI & Router Key berhasil disimpan!");
      setShowKeyModal(false);
    } catch (err: any) {
      message.error("Gagal menyimpan pengaturan: " + (err.message || err));
    } finally {
      setSaving(false);
    }
  };

  // 4. Test AI Connection
  const handleTestConnection = async () => {
    if (testingConnection) return;
    const activeKeyVal = getActiveKeyInfo().key?.trim() || "";
    const activeBase = useCustomRouter ? customBaseUrl.trim() : undefined;
    const activeModel = useCustomRouter && customModelName.trim() ? customModelName.trim() : selectedModel;

    if (!activeKeyVal) {
      message.warning(`Silakan isi API Key (${getActiveKeyInfo().provider}) terlebih dahulu.`);
      return;
    }
    if (useCustomRouter && (!activeBase || !customModelName.trim())) {
      message.warning("Silakan isi Base URL dan Nama Model untuk Custom OpenAI API.");
      return;
    }

    setTestingConnection(true);
    setConnectionResult(null);
    const started = performance.now();

    try {
      const res = await aiService.testChat({
        model: activeModel,
        systemPrompt: "Reply briefly with OK.",
        message: "Ping",
        temperature: 0.1,
        apiKey: activeKeyVal,
        apiBase: activeBase,
      });

      const latencyMs = Math.round(performance.now() - started);
      const replyText = (res?.reply || "").trim();
      const lower = replyText.toLowerCase();
      const looksLikeError =
        !replyText ||
        lower.startsWith("error") ||
        lower.startsWith("gagal") ||
        lower.includes("maaf, terjadi kesalahan") ||
        lower.includes("connection refused") ||
        lower.includes("unauthorized") ||
        lower.includes("invalid api key");

      if (looksLikeError) {
        const errText = replyText || "Model tidak memberikan respons yang valid.";
        setConnectionResult({ ok: false, message: errText, latencyMs });
        message.error("Test koneksi AI gagal.");
      } else {
        setConnectionResult({
          ok: true,
          message: `Terhubung ke ${activeModel} — Respon: "${replyText.slice(0, 80)}"`,
          latencyMs,
        });
        message.success(`Koneksi AI berhasil! (${latencyMs} ms)`);
      }
    } catch (err: any) {
      const latencyMs = Math.round(performance.now() - started);
      const errMsg =
        err?.response?.data?.message ||
        err?.response?.data?.reply ||
        err?.message ||
        "Gagal menghubungi provider AI.";
      setConnectionResult({ ok: false, message: errMsg, latencyMs });
      message.error("Test koneksi AI gagal: " + errMsg);
    } finally {
      setTestingConnection(false);
    }
  };

  // 5. Send Test Message in Playground Simulator
  const handleSendTest = async () => {
    if (!testInput.trim() || testLoading) return;

    const userText = testInput.trim();
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    setChatMessages((prev) => [...prev, { role: "user", content: userText, time: now }]);
    setTestInput("");
    setTestLoading(true);

    try {
      const activeKey = getActiveKeyInfo().key;
      const activeBase = useCustomRouter ? customBaseUrl : undefined;
      const activeModel = useCustomRouter && customModelName ? customModelName : selectedModel;

      const res = await aiService.testChat({
        model: activeModel,
        systemPrompt: systemPrompt,
        message: userText,
        temperature: temperature,
        apiKey: activeKey || undefined,
        apiBase: activeBase || undefined,
      });

      const botTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply, time: botTime },
      ]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "❌ Gagal: " + (err.response?.data?.message || err.message),
          time: now,
        },
      ]);
    } finally {
      setTestLoading(false);
    }
  };

  const activeKey = getActiveKeyInfo();
  const activeModel = useCustomRouter && customModelName ? customModelName : selectedModel;
  const model = models.find((m) => m.id === selectedModel);
  const device = devices.find((d) => d.id === selectedDeviceId);
  const presets = [
    { name: "Sumopod AI", baseUrl: "https://ai.sumopod.com/v1", modelName: "gpt-4o-mini" },
    {
      name: "NVIDIA Build",
      baseUrl: "https://integrate.api.nvidia.com/v1",
      modelName: "nvidia/llama-3.1-nemotron-70b-instruct",
    },
    {
      name: "OpenRouter",
      baseUrl: "https://openrouter.ai/api/v1",
      modelName: "openai/gpt-4o-mini",
    },
    { name: "Ollama", baseUrl: "http://localhost:11434/v1", modelName: "llama3" },
  ];
  const providers = [
    {
      name: "Google Gemini",
      value: geminiApiKey,
      set: setGeminiApiKey,
      link: "https://aistudio.google.com/app/apikey",
    },
    {
      name: "OpenAI",
      value: openaiApiKey,
      set: setOpenaiApiKey,
      link: "https://platform.openai.com/api-keys",
    },
    {
      name: "DeepSeek",
      value: deepseekApiKey,
      set: setDeepseekApiKey,
      link: "https://platform.deepseek.com/api_keys",
    },
    { name: "Groq", value: groqApiKey, set: setGroqApiKey, link: "https://console.groq.com/keys" },
    {
      name: "Anthropic",
      value: anthropicApiKey,
      set: setAnthropicApiKey,
      link: "https://console.anthropic.com/settings/keys",
    },
    {
      name: "NVIDIA Build",
      value: nvidiaApiKey,
      set: setNvidiaApiKey,
      link: "https://build.nvidia.com",
    },
  ];

  const customFields = (
    <div className="space-y-4">
      <div>
        <label className={label}>Preset provider</label>
        <Select
          className="w-full"
          placeholder="Pilih preset (opsional)"
          options={presets.map((p) => ({ value: p.name, label: p.name }))}
          onChange={(name) => {
            const preset = presets.find((p) => p.name === name);
            if (preset) applyCustomPreset(preset);
          }}
        />
      </div>
      <div>
        <label className={label}>Base URL</label>
        <Input
          value={customBaseUrl}
          onChange={(e) => setCustomBaseUrl(e.target.value)}
          placeholder="https://openrouter.ai/api/v1"
        />
      </div>
      <div>
        <label className={label}>Nama model</label>
        <Input
          value={customModelName}
          onChange={(e) => setCustomModelName(e.target.value)}
          placeholder="openai/gpt-4o-mini"
        />
      </div>
    </div>
  );

  if (loading)
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spin size="large" />
      </div>
    );

  return (
    <ConfigProvider
      theme={{
        token: { colorPrimary: "#059669", borderRadius: 8, controlHeight: 40, fontSize: 14 },
      }}
    >
      <main className="mx-auto max-w-[1440px] space-y-6 text-slate-900 dark:text-slate-100">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <RobotOutlined />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">AI Assistant</h1>
              <p className={muted}>Kelola balasan otomatis WhatsApp.</p>
            </div>
          </div>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            disabled={!selectedDeviceId}
            onClick={handleSave}
          >
            Simpan Pengaturan
          </Button>
        </header>
        {!devices.length ? (
          <Alert
            type="warning"
            showIcon
            message="Belum ada perangkat WhatsApp"
            description="Tambahkan perangkat melalui menu Devices terlebih dahulu."
          />
        ) : (
          <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="min-w-0 space-y-5">
              <section className={panel}>
                <h2 className={heading}>Perangkat WhatsApp</h2>
                <div className="mt-4">
                  <label className={label}>Pilih perangkat</label>
                  <Select
                    className="w-full"
                    value={selectedDeviceId ?? undefined}
                    onChange={handleDeviceChange}
                    options={devices.map((d) => ({
                      value: d.id,
                      label: `${d.name} — ${d.phoneNumber || "Tanpa nomor"}`,
                    }))}
                  />
                </div>
                {device && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Status perangkat: {device.status}
                  </p>
                )}
                <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div>
                    <p className="font-medium">Balasan otomatis</p>
                    <p className={muted}>{isEnabled ? "AI diaktifkan" : "AI dinonaktifkan"}</p>
                  </div>
                  <Switch
                    checked={isEnabled}
                    onChange={setIsEnabled}
                    aria-label="Balasan otomatis"
                  />
                </div>
              </section>
              <section className={panel}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className={heading}>Model AI</h2>
                  <Button icon={<KeyOutlined />} onClick={() => setShowKeyModal(true)}>
                    Kelola API Key
                  </Button>
                </div>
                <div className="mt-4 space-y-4">
                  <div>
                    <label className={label}>Jenis koneksi</label>
                    <Select
                      className="w-full"
                      value={useCustomRouter ? "custom" : "standard"}
                      onChange={(v) => setUseCustomRouter(v === "custom")}
                      options={[
                        { value: "standard", label: "Provider bawaan" },
                        { value: "custom", label: "Custom OpenAI API" },
                      ]}
                    />
                  </div>
                  {useCustomRouter ? (
                    customFields
                  ) : (
                    <div>
                      <label className={label}>Model</label>
                      <Select
                        showSearch
                        optionFilterProp="label"
                        className="w-full"
                        value={selectedModel}
                        onChange={setSelectedModel}
                        options={models.map((m) => ({
                          value: m.id,
                          label: `${m.name} · ${m.provider}`,
                        }))}
                      />
                      {model && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                          {model.description} · Konteks: {model.contextWindow}
                        </p>
                      )}
                    </div>
                  )}
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <label className="text-sm font-medium">API Key</label>
                      <span
                        className={
                          activeKey.key
                            ? "text-xs text-emerald-600 dark:text-emerald-400"
                            : "text-xs text-slate-500"
                        }
                      >
                        {activeKey.key ? "Key terisi" : "Belum diisi"}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Input.Password
                        className="flex-1"
                        value={activeKey.key}
                        onChange={(e) => {
                          activeKey.setKey(e.target.value);
                          setConnectionResult(null);
                        }}
                        placeholder={activeKey.placeholder}
                      />
                      <Button
                        icon={<ApiOutlined />}
                        loading={testingConnection}
                        onClick={handleTestConnection}
                        className="shrink-0 !border-emerald-600 !text-emerald-700 hover:!bg-emerald-50 dark:!text-emerald-400 dark:hover:!bg-emerald-500/10"
                      >
                        Test Koneksi
                      </Button>
                    </div>
                    {connectionResult && (
                      <Alert
                        className="mt-3"
                        type={connectionResult.ok ? "success" : "error"}
                        showIcon
                        message={
                          connectionResult.ok
                            ? `Koneksi Berhasil (${connectionResult.latencyMs} ms)`
                            : "Koneksi Gagal"
                        }
                        description={connectionResult.message}
                      />
                    )}
                    {activeKey.link && (
                      <a
                        className="mt-2 inline-block text-xs !text-emerald-600 dark:!text-emerald-400"
                        href={activeKey.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Dapatkan API Key {activeKey.provider} ↗
                      </a>
                    )}
                  </div>
                </div>
              </section>
              <section className={panel}>
                <h2 className={heading}>Instruksi asisten</h2>
                <p className={muted}>Tentukan cara AI menjawab pelanggan.</p>
                <div className="mt-4 space-y-4">
                  <Select
                    className="w-full"
                    placeholder="Gunakan template (opsional)"
                    options={PROMPT_TEMPLATES.map((t, i) => ({ value: i, label: t.title }))}
                    onChange={(i) => setSystemPrompt(PROMPT_TEMPLATES[i].prompt)}
                  />
                  <TextArea
                    aria-label="Instruksi asisten"
                    rows={7}
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    placeholder="Tuliskan instruksi dan SOP asisten..."
                  />
                </div>
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex justify-between gap-2">
                    <label className={label}>Kreativitas respons</label>
                    <span className="text-sm font-medium text-emerald-600">
                      {temperature.toFixed(1)}
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={1}
                    step={0.1}
                    value={temperature}
                    onChange={setTemperature}
                  />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Faktual</span>
                    <span>Kreatif</span>
                  </div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={label}>Memori percakapan</label>
                      <Select
                        className="w-full"
                        value={maxHistoryTurns}
                        onChange={setMaxHistoryTurns}
                        options={[2, 4, 6, 10].map((n) => ({
                          value: n,
                          label: `${n} pesan terakhir`,
                        }))}
                      />
                    </div>
                    <div>
                      <label className={label}>Mode respons</label>
                      <Select
                        className="w-full"
                        value={triggerMode}
                        onChange={setTriggerMode}
                        options={[
                          { value: "UNKNOWN_ONLY", label: "Jika keyword tidak cocok" },
                          { value: "ALL", label: "Semua pesan masuk" },
                        ]}
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>
            <section className="flex h-[620px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 xl:sticky xl:top-4">
              <header className="flex items-center justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800">
                <div className="min-w-0">
                  <h2 className={heading}>Playground</h2>
                  <p
                    className="truncate text-xs text-slate-500 dark:text-slate-400"
                    title={activeModel}
                  >
                    {activeModel}
                  </p>
                </div>
                <Button
                  type="text"
                  icon={<ClearOutlined />}
                  disabled={testLoading}
                  onClick={() => setChatMessages([])}
                >
                  Reset
                </Button>
              </header>
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-slate-50/70 p-4 dark:bg-slate-950/40">
                {!chatMessages.length && (
                  <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600 dark:bg-emerald-500/10">
                      <RobotOutlined />
                    </div>
                    <p className="font-medium">Uji respons AI</p>
                    <p className="max-w-xs text-sm text-slate-500 dark:text-slate-400">
                      Kirim pesan untuk mencoba instruksi dan model yang Anda pilih.
                    </p>
                  </div>
                )}
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[90%] whitespace-pre-wrap break-words rounded-xl px-4 py-3 text-sm leading-relaxed ${msg.role === "user" ? "bg-emerald-600 text-white" : "border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800"}`}
                    >
                      {msg.content}
                    </div>
                    <span className="mt-1 text-[10px] text-slate-500">{msg.time}</span>
                  </div>
                ))}
                {testLoading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Spin size="small" /> AI sedang menjawab...
                  </div>
                )}
              </div>
              <div className="border-t border-slate-100 p-4 dark:border-slate-800">
                <div className="flex gap-2">
                  <Input
                    aria-label="Pesan uji"
                    placeholder="Ketik pesan..."
                    value={testInput}
                    onChange={(e) => setTestInput(e.target.value)}
                    onPressEnter={handleSendTest}
                    disabled={testLoading}
                  />
                  <Button
                    type="primary"
                    aria-label="Kirim pesan"
                    icon={<SendOutlined />}
                    loading={testLoading}
                    disabled={!testInput.trim()}
                    onClick={handleSendTest}
                  />
                </div>
                <p className="mt-2 text-center text-[11px] text-slate-500">
                  Simulasi tidak mengirim pesan ke WhatsApp.
                </p>
              </div>
            </section>
          </div>
        )}
        <Modal
          title="Kelola API Key"
          open={showKeyModal}
          onCancel={() => setShowKeyModal(false)}
          footer={[
            <Button
              key="test"
              icon={<ApiOutlined />}
              loading={testingConnection}
              onClick={handleTestConnection}
              className="!border-emerald-600 !text-emerald-700 dark:!text-emerald-400"
            >
              Test Koneksi Aktif
            </Button>,
            <Button key="cancel" onClick={() => setShowKeyModal(false)}>
              Tutup
            </Button>,
            <Button key="save" type="primary" loading={saving} onClick={handleSave}>
              Simpan
            </Button>,
          ]}
          width={560}
        >
          <div className="max-h-[65vh] space-y-4 overflow-y-auto py-3 pr-1">
            <p className={muted}>Konfigurasi key untuk perangkat yang dipilih.</p>
            {providers.map((p) => (
              <div key={p.name}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label className="text-sm font-medium">{p.name}</label>
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs !text-emerald-600"
                  >
                    Dapatkan key ↗
                  </a>
                </div>
                <Input.Password
                  value={p.value}
                  onChange={(e) => p.set(e.target.value)}
                  placeholder="Masukkan API Key"
                />
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
              <span className="font-medium">Custom OpenAI API</span>
              <Switch checked={useCustomRouter} onChange={setUseCustomRouter} />
            </div>
            {useCustomRouter && (
              <>
                {customFields}
                <div>
                  <label className={label}>Custom API Key</label>
                  <Input.Password
                    value={customApiKey}
                    onChange={(e) => setCustomApiKey(e.target.value)}
                    placeholder="sk-..."
                  />
                </div>
              </>
            )}
          </div>
        </Modal>
      </main>
    </ConfigProvider>
  );
}
