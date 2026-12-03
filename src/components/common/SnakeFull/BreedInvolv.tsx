import { useState } from "preact/hooks";
import { Accordion, Anchor, Box, Loader, Text } from "@mantine/core";
import { createColumnHelper } from "@tanstack/react-table";
import { IResBreedingList } from "@/api/breeding/models";
import { ESupaBreed, categoryToShort } from "@/api/common";
import { useSupaGet } from "@/api/hooks";
import { dateDiffDecl, getDateObj, getDateShort } from "@/utils/time";
import { StackSimpleTable } from "../StackTable/StackSimpleTable";
import { eventsOpts } from "../forms/snakeBreed/common";

const forSelect = ["breed_males_ids", "males_events", "id", "male_names", "female_name"].join(", ");

export const BreedInvolv = ({ category, sex, snakeId }) => {
  const [value, setValue] = useState<string | null>(null);
  const filterExp = sex === "male" ? (b) => b.filter("breed_males_ids", "cs", `{${snakeId}}`) : (b) => b.eq("female_id", snakeId);
  const { data: breed, isPending, isError } = useSupaGet<IResBreedingList[]>({ t: ESupaBreed[`${categoryToShort[category].toUpperCase()}_BREED_V`], s: forSelect, f: filterExp, id: snakeId }, sex != null && value != null);

  const dt = sex === "male" ? makeMaleData(breed, snakeId) : makeFemaleData(breed);

  return (
    <Accordion variant="separated" radius="md" value={value} onChange={setValue} w="100%" maw="100%">
      <Accordion.Item value="breed_involv_open" bg="transparent" bd={`1px solid var(--mantine-color-dark-5)`}>
        <Accordion.Control fz="xs" disabled={sex == null}>
          <Box>
            <Text fw={500} size="xs">
              Участие в Бридинг проектах
            </Text>
            <Text size="xs" c="grey">
              Позволяет понять сколько змея уже отдыхает после последней попытки бридинга
            </Text>
          </Box>
        </Accordion.Control>
        <Accordion.Panel>
          {isError ? (
            <Text fw={500} c="var(--mantine-color-error)">
              Не удалось подгрузить данные
            </Text>
          ) : isPending ? (
            <Loader size="xs" display="block" m="auto" />
          ) : (
            <StackSimpleTable
              data={dt ?? []}
              columns={makeInvColumns({ sex, cat: category })}
              maxHeight={302}
              initSort={[
                {
                  id: "date",
                  desc: true,
                },
              ]}
            />
          )}
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
};

const makeFemaleData = (breedings: IResBreedingList[]) => {
  if (breedings == null) return [];

  const res: any[] = [];
  breedings.forEach((b) => {
    b.breed_males_ids.forEach((c, ind) => {
      const last = b.males_events?.[c]?.[0];
      const ev = {
        animal_name: b.male_names[ind],
        event: last?.event,
        date: last.date,
        id: last.id,
        breed_id: b.id,
      };
      res.push(ev);
    });
  });
  return res;
};

const makeMaleData = (breedings: IResBreedingList[], id) => {
  if (breedings == null) return [];
  const res: any[] = [];
  breedings.forEach((b) => {
    const trg = b.breed_males_ids.find((k) => k === id);
    const last = b.males_events?.[trg!]?.[0];
    const ev = {
      animal_name: b.female_name,
      event: last?.event,
      date: last.date,
      id: last.id,
      breed_id: b.id,
    };
    res.push(ev);
  });
  return res;
};

type IBreedType = {
  id: string;
  animal_name: string;
  date: string;
  breed_id: string;
  event: string;
};

const columnHelper = createColumnHelper<IBreedType>();

const makeInvColumns = ({ sex, cat }) => [
  columnHelper.accessor("date", {
    header: () => "Дата",
    cell: ({ cell }) => (
      <Text size="sm" style={{ alignSelf: "center" }}>
        {dateDiffDecl(cell.getValue()!)} / {getDateShort(cell.getValue()!)}
      </Text>
    ),
    size: 1,
    maxSize: 3,
    minSize: 180,
    sortingFn: (rowA: any, rowB: any, k: any) => getDateObj(rowA.getValue("date")) - getDateObj(rowB.getValue("date")),
  }),

  columnHelper.accessor("event", {
    header: () => "Действие",
    cell: ({ cell }) => eventsOpts.find((g) => cell.getValue() === g.value)?.label,
    size: 4,
    maxSize: 2,
    minSize: 108,
    enableSorting: false,
  }),

  columnHelper.accessor("animal_name", {
    header: () => (sex === "female" ? "Самец" : "Самка"),
    cell: ({ cell }) => <Text>{cell.getValue()}</Text>,
    size: 6,
    maxSize: 2,
    minSize: 180,
    enableSorting: false,
  }),

  columnHelper.accessor("breed_id", {
    header: () => "Проект",
    cell: ({ cell }) => (
      <Anchor href={`/breeding/${cat}?id=${cell.getValue()}`} td="underline">
        {`${cell.getValue().slice(0, 4)}...${cell.getValue().slice(-4)}`}
      </Anchor>
    ),
    size: 8,
    maxSize: 5,
    minSize: 108,
    enableSorting: false,
  }),
];
