import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Variant } from "@/lib/variants";
import { defaultMoney, priceFromInput, priceStep, priceToInput, type StoreMoney } from "@/lib/currency";
import { appendBatchVariants, batchOptions, missingBatchOptions } from "@/lib/variant-batch";

export type GalleryItem = { path?: string; file?: File; url: string };
export const MAX_PHOTOS = 6;

export function VariantsEditor({
  axes,
  value,
  onChange,
  money = defaultMoney,
}: {
  axes: string[];
  value: Variant[];
  onChange: (v: Variant[]) => void;
  money?: StoreMoney;
}) {
  const [includeColor, setIncludeColor] = useState(false);
  const baseNames = [...new Set([...(axes.length ? axes : ["opción"]), ...value.flatMap(v => Object.keys(v.options ?? {}))])];
  const hasSize = baseNames.some(a => /^(tallas?|size|sizes)$/i.test(a));
  const hasColor = baseNames.some(a => /^(colores?|colou?r)$/i.test(a));
  const names = includeColor && !hasColor ? [...baseNames, "color"] : baseNames;
  const [batch, setBatch] = useState<Record<string, string>>({});
  const [batchStock, setBatchStock] = useState("1");
  const [batchPrice, setBatchPrice] = useState("");
  const [batchOpen, setBatchOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const combinations = batchOptions(names, batch);
  const missing = missingBatchOptions(value, names, batch);
  const stock = Number(batchStock);
  const price = batchPrice.trim() ? priceFromInput(Number(batchPrice), money) : null;
  const validBatch = batchStock.trim() && Number.isInteger(stock) && stock >= 0 && (price === null || (Number.isFinite(price) && price >= 0));
  const set = (i: number, patch: Partial<Variant>) =>
    onChange(
      value.map((v, n) => {
        if (n !== i) return v;
        const next = { ...v, ...patch };
        return {
          ...next,
          label: names
            .map((a) => next.options?.[a])
            .filter(Boolean)
            .join(" / "),
        };
      }),
    );
  return (
    <fieldset className="space-y-2">
      <legend className="font-medium">Variantes</legend>
      <Button type="button" variant="outline" size="sm" className="min-h-11" aria-expanded={batchOpen} onClick={() => setBatchOpen(!batchOpen)}><Plus />Crear combinaciones</Button>
      {batchOpen && <div className="space-y-3 border-y border-border py-4">
        {hasSize && !hasColor && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={includeColor} onChange={e => setIncludeColor(e.target.checked)} />Incluir color</label>}
        <div className="grid gap-3 sm:grid-cols-2">
          {names.map(a => <label key={a} className="min-w-0 space-y-1 text-sm"><span>{/^(tallas?|size|sizes)$/i.test(a) ? "Tallas" : /^(colores?|colou?r)$/i.test(a) ? "Colores" : a} (separados por coma o /)</span><Input aria-label={`Lista de ${a}`} placeholder={/^(tallas?|size|sizes)$/i.test(a) ? "S, M, L" : /^(colores?|colou?r)$/i.test(a) ? "Negro, Blanco, Verde" : "Opción 1, Opción 2"} value={batch[a] ?? ""} onChange={e => { setBatch({ ...batch, [a]: e.target.value }); setNotice(""); }} /></label>)}
          <label className="space-y-1 text-sm"><span>Stock por combinación</span><Input aria-label="Stock por combinación" type="number" min={0} step={1} value={batchStock} onChange={e => setBatchStock(e.target.value)} /></label>
          <label className="space-y-1 text-sm"><span>Precio por combinación (opcional)</span><Input aria-label="Precio por combinación" type="number" min={0} step={priceStep(money)} placeholder="Precio del producto" value={batchPrice} onChange={e => setBatchPrice(e.target.value)} /></label>
        </div>
        {combinations.length > 0 && <p className="text-sm text-muted-foreground">{missing.length} combinaciones nuevas · {combinations.length - missing.length} existentes · {validBatch ? missing.length * stock : 0} unidades nuevas</p>}
        <Button type="button" variant="outline" className="h-auto min-h-11 max-w-full whitespace-normal" disabled={!missing.length || !validBatch} onClick={() => {
          onChange(appendBatchVariants(value, missing, names, stock, price, () => crypto.randomUUID()));
          setNotice(`${missing.length} combinaciones agregadas`);
        }}><Plus />Agregar combinaciones{missing.length > 0 ? ` (${missing.length})` : ""}</Button>
        {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
      </div>}
      {value.map((v, i) => (
        <div
          key={v.id}
          className="grid grid-cols-2 gap-2 rounded-md border border-border p-2 sm:grid-cols-4"
        >
          {names.map((a) => (
            <Input
              key={a}
              aria-label={a}
              placeholder={a[0]?.toUpperCase() + a.slice(1)}
              required
              value={v.options?.[a] ?? ""}
              onChange={(e) => set(i, { options: { ...v.options, [a]: e.target.value } })}
            />
          ))}
          <Input
            aria-label="Stock de la variante"
            type="number"
            min={v.reserved ?? 0}
            required
            placeholder="Stock"
            value={v.stock}
            onChange={(e) => set(i, { stock: Number(e.target.value) })}
          />
          <Input
            aria-label="Precio de la variante"
            type="number"
            min={0}
            step={priceStep(money)}
            placeholder="Precio (opcional)"
            value={v.price == null ? "" : priceToInput(v.price, money)}
            onChange={(e) =>
              set(i, { price: e.target.value === "" ? null : priceFromInput(Number(e.target.value), money) })
            }
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={(v.reserved ?? 0) > 0}
            title={(v.reserved ?? 0) > 0 ? "Tiene pedidos pendientes" : "Quitar variante"}
            onClick={() => onChange(value.filter((_, n) => n !== i))}
          >
            <Trash2 />
            Quitar
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          onChange([
            ...value,
            { id: crypto.randomUUID(), label: "", options: {}, stock: 1, reserved: 0, price: null },
          ])
        }
      >
        <Plus />
        Agregar variante
      </Button>
    </fieldset>
  );
}

export function PhotosEditor({
  value,
  onChange,
}: {
  value: GalleryItem[];
  onChange: (v: GalleryItem[]) => void;
}) {
  const move = (i: number, d: number) => {
    const n = [...value];
    const [x] = n.splice(i, 1);
    if (x) n.splice(i + d, 0, x);
    onChange(n);
  };
  return (
    <fieldset className="space-y-2">
      <legend className="font-medium">
        Fotos ({value.length}/{MAX_PHOTOS})
      </legend>
      <p className="text-sm text-muted-foreground">La primera foto es la portada del producto.</p>
      <div className="grid grid-cols-3 gap-2">
        {value.map((g, i) => (
          <div key={g.url} className="relative">
            <img
              src={g.url}
              alt={`Foto ${i + 1}`}
              className="aspect-square w-full rounded object-cover"
            />
            <div className="mt-1 flex justify-center gap-1">
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-7 w-7"
                aria-label="Mover antes"
                disabled={!i}
                onClick={() => move(i, -1)}
              >
                <ArrowUp className="h-3 w-3" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-7 w-7"
                aria-label="Mover después"
                disabled={i === value.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown className="h-3 w-3" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-7 w-7"
                aria-label="Quitar foto"
                onClick={() => onChange(value.filter((_, n) => n !== i))}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ))}
      </div>
      {value.length < MAX_PHOTOS && (
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-accent">
          <Plus className="h-4 w-4" />
          Subir imágenes
          <Input
            aria-label="Agregar fotos"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              const files = [...(e.target.files ?? [])].slice(0, MAX_PHOTOS - value.length);
              onChange([
                ...value,
                ...files.map((file) => ({ file, url: URL.createObjectURL(file) })),
              ]);
              e.target.value = "";
            }}
          />
        </label>
      )}
    </fieldset>
  );
}

export function AttributesEditor({
  fields,
  value,
  onChange,
}: {
  fields: string[];
  value: Record<string, string>;
  onChange: (v: Record<string, string>) => void;
}) {
  if (!fields.length)
    return (
      <p className="text-sm text-muted-foreground">
        Agrega campos de ficha técnica en la sección «Ficha técnica» del panel.
      </p>
    );
  return (
    <fieldset className="space-y-2">
      <legend className="font-medium">Ficha técnica</legend>
      {fields.map((f) => (
        <label key={f} className="block space-y-1">
          <span>{f}</span>
          <Input
            maxLength={200}
            value={value[f] ?? ""}
            onChange={(e) => onChange({ ...value, [f]: e.target.value })}
          />
        </label>
      ))}
    </fieldset>
  );
}
