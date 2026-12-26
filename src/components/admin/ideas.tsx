"use client";

import { newId } from "@/lib/admin/content";
import { squarePhotos } from "@/lib/admin/photos";
import type { Idea, IdeaGroup } from "@/lib/types";
import { TextField } from "../fields";
import { AddButton, DeleteButton, MoveButtons, PhotoInput, Status, Switch, Thumb, card, heaviest, moveItem, nameOr } from "./parts";
import { useStore } from "./store";

const photoOf = (design: Idea | undefined) => design && `/images/custom/${design.image}`;

/** A description that was only the name follows the new name. One that describes the picture stays. */
function rename(design: Idea, name: string) {
  if (design.alt === design.name) design.alt = "";
  design.name = name;
}

type Props = { opened: number | null; onOpen: (index: number | null) => void };

export function Ideas({ opened, onOpen }: Props) {
  const { base, content, edit } = useStore();
  const { groups } = content.ideas;
  if (opened !== null && groups[opened]) return <GroupEditor index={opened} group={groups[opened]} onClose={() => onOpen(null)} />;

  function add() {
    edit(({ ideas }) => void ideas.groups.push({ id: newId("ideas"), name: "", text: "", designs: [] }));
    onOpen(groups.length);
  }

  return (
    <div className="space-y-4">
      <p data-tour="ideas" className="text-cocoa">كل مجموعة هنا بتبقى سلايدر في صفحة «تقدر تطلب إيه»، واختيار في فورم الطلب.</p>
      <ul className="space-y-3">
        {groups.map((group, i) => (
          <li key={group.id} data-tour={i === 0 ? "ideas" : undefined} className={`${card} flex flex-wrap items-center gap-x-4 gap-y-3`}>
            <span className="flex shrink-0">
              {group.designs.slice(0, 3).map((design, n) => <Thumb key={design.id} path={photoOf(design)} className={`size-16 rounded-full border-[3px] border-paper ${n ? "-ms-9" : ""}`} />)}
              {group.designs.length === 0 && <Thumb path={undefined} className="size-16 rounded-full" />}
            </span>
            <div className="min-w-0 flex-1 basis-40">
              <p className="text-lg leading-snug font-semibold">{nameOr(group.name)}</p>
              <p className="mt-0.5 mb-1.5 text-sm text-cocoa">عدد الأفكار: {group.designs.length}</p>
              <Status item={group} published={base.ideas.groups.find((g) => g.id === group.id)} isHidden={!group.designs.some((d) => d.visible)} />
            </div>
            <div className="flex w-full items-center justify-between sm:w-auto">
              <span className="flex">
                <MoveButtons name={nameOr(group.name)} index={i} count={groups.length} onMove={(by) => edit(({ ideas }) => moveItem(ideas.groups, i, by))} />
                <DeleteButton name={nameOr(group.name)} onDelete={() => edit(({ ideas }) => void ideas.groups.splice(i, 1))} />
              </span>
              <button type="button" className="btn btn-paper min-h-11 px-5" aria-label={`عدّل ${nameOr(group.name)}`} onClick={() => onOpen(i)}>عدّل</button>
            </div>
          </li>
        ))}
      </ul>
      <AddButton onClick={add}>مجموعة جديدة</AddButton>
    </div>
  );
}

function GroupEditor({ index, group, onClose }: { index: number; group: IdeaGroup; onClose: () => void }) {
  const { base, edit, addFiles } = useStore();
  const published = base.ideas.groups.find((g) => g.id === group.id);
  const change = (fn: (group: IdeaGroup) => void) => edit(({ ideas }) => fn(ideas.groups[index]!));
  /** For photos: the lists may have been reordered while they were being made smaller. */
  const changeLater = (fn: (group: IdeaGroup) => void) => edit(({ ideas }) => ideas.groups.filter((g) => g.id === group.id).forEach(fn));

  /** Saves the photo under a new name, so visitors never see an old copy kept by their browser. */
  async function upload(file: File) {
    const id = newId("idea");
    const image = `${id}.webp`;
    const files = await squarePhotos(file, { [`/images/custom/${image}`]: 720 });
    await addFiles(files);
    return { id, image, bytes: heaviest(files) };
  }

  return (
    <div className="space-y-5">
      <button type="button" className="link min-h-11" onClick={onClose}>رجوع للمجموعات</button>
      <h1 className="text-4xl">{group.name.trim() || "مجموعة جديدة"}</h1>
      <section className={`${card} space-y-4`} aria-label="المجموعة">
        <TextField id="group-name" label="اسم المجموعة" value={group.name} maxLength={40} required onChange={(name) => change((g) => void (g.name = name))} />
        <TextField id="group-text" label="جملة تحت الاسم" value={group.text} maxLength={140} onChange={(text) => change((g) => void (g.text = text))} />
      </section>
      <ul aria-label="الأفكار" className="space-y-3">
        {group.designs.map((design, i) => (
          <li key={design.id} className={`${card} flex flex-wrap items-start gap-4`}>
            <Thumb path={photoOf(design)} className="size-28 rounded-2xl" />
            <div className="min-w-0 flex-1 basis-48 space-y-1">
              <TextField id={`${design.id}-name`} label="اسم الفكرة" value={design.name} maxLength={60} required onChange={(name) => change((g) => rename(g.designs[i]!, name))} />
              <PhotoInput
                quiet
                label="غيّر الصورة"
                onPhoto={async (file) => {
                  const { image, bytes } = await upload(file);
                  changeLater((g) => g.designs.filter((d) => d.id === design.id).forEach((d) => Object.assign(d, { image, alt: "" })));
                  return bytes;
                }}
              />
            </div>
            <div className="flex w-full items-center justify-between">
              <span className="flex flex-wrap items-center gap-x-4">
                <Switch label="ظاهرة" checked={design.visible} onChange={(visible) => change((g) => void (g.designs[i]!.visible = visible))} />
                <Status item={design} published={published?.designs.find((d) => d.id === design.id)} isHidden={!design.visible} />
              </span>
              <span className="flex">
                <MoveButtons name={nameOr(design.name)} index={i} count={group.designs.length} onMove={(by) => change((g) => moveItem(g.designs, i, by))} />
                <DeleteButton name={nameOr(design.name)} onDelete={() => change((g) => void g.designs.splice(i, 1))} />
              </span>
            </div>
          </li>
        ))}
      </ul>
      <PhotoInput
        multiple
        label="ضيف فكرة بصورة"
        onPhoto={async (file) => {
          const { id, image, bytes } = await upload(file);
          changeLater((g) => void g.designs.push({ id, name: "", image, alt: "", visible: true }));
          return bytes;
        }}
      />
      <p className="text-sm text-cocoa">الصورة بتتقص مربع من النص.</p>
    </div>
  );
}
