"use client";

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Share2,
  Copy,
  ExternalLink,
  Tag,
  DollarSign,
  Calendar,
  Camera,
  Sparkles,
  CheckCircle,
  XCircle,
  MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useInventory } from "@/hooks/useInventory";
import {
  CONDITION_LABELS,
  STATUS_LABELS,
  PLATFORM_LABELS,
  CATEGORIES,
  InventoryItem,
} from "@/types/inventory";
import { format } from "date-fns";
import { toast } from "sonner";
import { AIAssistant } from "@/pages/AIAssistant";

export function AddItem() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { items, addItem, updateItem } = useInventory();

  const [showAI, setShowAI] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [condition, setCondition] = useState<InventoryItem["condition"]>("good");
  const [price, setPrice] = useState<number | "">("");
  const [tags, setTags] = useState<string>("");

  // Load existing item if editing
  useEffect(() => {
    if (id) {
      const item = items.find((i) => i.id === id);
      if (item) {
        setName(item.name);
        setCategory(item.category);
        setDescription(item.description);
        setCondition(item.condition);
        setPrice(item.purchasePrice ?? "");
        setTags(item.tags.join(", "));
      }
    }
  }, [id, items]);

  const handleSave = async () => {
    const newItem: Omit<InventoryItem, "id" | "createdAt" | "updatedAt"> = {
      name,
      category,
      description,
      condition,
      purchasePrice: typeof price === "number" ? price : undefined,
      suggestedPrice: 0,
      listedPrice: undefined,
      soldPrice: undefined,
      status: "draft",
      photos: [],
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      notes: "",
      createdAt: "",
      updatedAt: "",
      platform: undefined,
      aiSuggestions: undefined,
    };

    if (id) {
      await updateItem(id, newItem);
      toast.success("Item updated");
    } else {
      await addItem(newItem);
      toast.success("Item added");
    }
    navigate("/inventory");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {id ? "Edit Item" : "Add New Item"}
        </h1>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm<dyad-write path="src/pages/AddItem.tsx" description="Complete AddItem component with correct AIAssistant import">
"use client";

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Share2,
  Copy,
  ExternalLink,
  Tag,
  DollarSign,
  Calendar,
  Camera,
  Sparkles,
  CheckCircle,
  XCircle,
  MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useInventory } from "@/hooks/useInventory";
import {
  CONDITION_LABELS,
  STATUS_LABELS,
  PLATFORM_LABELS,
  CATEGORIES,
  InventoryItem,
} from "@/types/inventory";
import { format } from "date-fns";
import { toast } from "sonner";
import { AIAssistant } from "@/pages/AIAssistant";

export function AddItem() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { items, addItem, updateItem } = useInventory();

  const [showAI, setShowAI] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [condition, setCondition] = useState<InventoryItem["condition"]>("good");
  const [price, setPrice] = useState<number | "">("");
  const [tags, setTags] = useState<string>("");

  // Load existing item if editing
  useEffect(() => {
    if (id) {
      const item = items.find((i) => i.id === id);
      if (item) {
        setName(item.name);
        setCategory(item.category);
        setDescription(item.description);
        setCondition(item.condition);
        setPrice(item.purchasePrice ?? "");
        setTags(item.tags.join(", "));
      }
    }
  }, [id, items]);

  const handleSave = async () => {
    const newItem: Omit<InventoryItem, "id" | "createdAt" | "updatedAt"> = {
      name,
      category,
      description,
      condition,
      purchasePrice: typeof price === "number" ? price : undefined,
      suggestedPrice: 0,
      listedPrice: undefined,
      soldPrice: undefined,
      status: "draft",
      photos: [],
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      notes: "",
      createdAt: "",
      updatedAt: "",
      platform: undefined,
      aiSuggestions: undefined,
    };

    if (id) {
      await updateItem(id, newItem);
      toast.success("Item updated");
    } else {
      await addItem(newItem);
      toast.success("Item added");
    }
    navigate("/inventory");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {id ? "Edit Item" : "Add New Item"}
        </h1>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Category
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Tag className="h-5 w-5 text-gray-400" />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 block w-full pl-10 pr-3 rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500"
              rows={4}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Condition
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as InventoryItem["condition"])}
                className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500"
              >
                {Object.keys(CONDITION_LABELS).map((cond) => (
                  <option key={cond} value={cond}>
                    {CONDITION_LABELS[cond as InventoryItem["condition"]]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Purchase Price ($)
              </label>
              <div className="flex items-center">
                <span className="mr-2 text-gray-500">$</span>
                <input
                  type="number"
                  value={price === "" ? "" : price}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPrice(val === "" ? "" : parseFloat(val));
                  }}
                  className="w-32 rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              onClick={() => setShowAI(true)}
              className="w-full md:w-auto"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Get AI Suggestions
            </Button>
          </div>

          <div className="pt-4">
            <Button
              onClick={handleSave}
              className="w-full bg-gradient-to-r from-blue-600 to-orange-500 hover:from-blue-700 hover:to-orange-600 text-white font-medium py-2 px-4 rounded-md"
            >
              {id ? "Update Item" : "Add Item"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// AI Assistant Modal
function AIAssistantModal({
  isOpen,
  onClose,
  settings,
  contextItem,
}: {
  isOpen: boolean;
  onClose: () => void;
  settings: any;
  contextItem: { name: string; category: string; description: string };
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">AI Assistant</h2>
          <Button variant="outline" onClick={onClose} className="p-1">
            <XCircle className="w-4 h-4" />
          </Button>
        </div>
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              AI Analysis for: {contextItem.name}
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              This feature requires an OpenRouter API key. Please configure it in Settings.
            </p>
          </div>
          {settings.openRouterApiKey ? (
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                AI Suggestions (Placeholder)
              </h3>
              <p className="text-gray-700 dark:text-gray-300">
                This is where AI-generated suggestions would appear. In a full implementation,
                this would call the OpenRouter API to get pricing, description, and selling advice.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default AddItem;