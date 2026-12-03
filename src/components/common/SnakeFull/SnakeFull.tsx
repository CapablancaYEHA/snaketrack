import { useLocation } from "preact-iso";
import { useMemo, useState } from "preact/hooks";
import { Box, Button, ColorSwatch, CopyButton, Flex, Indicator, NumberFormatter, Paper, RemoveScroll, SegmentedControl, Select, Space, Stack, Text, Title } from "@mantine/core";
import { signal } from "@preact/signals";
import { isEmpty, toString } from "lodash-es";
import { ChartBubble, ChartLine } from "@/components/common/Chart/Line";
import { sortSnakeGenes } from "@/components/common/genetics/const";
import { GenePill } from "@/components/common/genetics/geneSelect";
import { SexName } from "@/components/common/sexName";
import { detailsDict, sliceDict, subjectDict } from "@/components/common/utils";
import { IconSwitch } from "@/components/navs/sidebar/icons/switch";
import { ECategories, IFeed, IResSnakesList, categoryToBaseTable } from "@/api/common";
import { getAge, getDate } from "@/utils/time";
import { disStats, snakeStatusToColor, snakeStatusToLabel } from "../Market/utils";
import { FamilyTree } from "../MyFlowTree/FamilyTree";
import { StackSimpleTable } from "../StackTable/StackSimpleTable";
import { EditShed, EditStats } from "../forms/editStats/formEditStats";
import { FeedSnakeSolo } from "../forms/feedSnake/formFeedSolo";
import { SnakeTags } from "../forms/snakeTags/formSnakeTags";
import { BreedInvolv } from "./BreedInvolv";
import { ClutchInvolv } from "./ClutchInvolv";
import { ZoomImage } from "./ZoomImage";
import css from "./styles.module.scss";
import { snakeFeedColumns } from "./utils";

const isFeedOpen = signal<boolean>(false);
const isTagOpen = signal<boolean>(false);
const isEditStats = signal<boolean>(false);
const isEditShed = signal<boolean>(false);

interface IProp {
  title: string;
  category: ECategories;
  data: IResSnakesList;
  snakeId: string;
}

export function SnakeFull({ title, category, data, snakeId }: IProp) {
  const location = useLocation();
  const [tab, setTab] = useState("common");
  const [scale, setScale] = useState("weeks");
  const [view, setView] = useState<"ko" | "snake" | "both">("both");
  const [slice, setSlice] = useState<"all" | "2" | "6" | "12">("all");

  const feedTable = useMemo(() => data?.feeding?.filter((a) => Object.values(a)?.some((b) => b != null)), [toString(data?.feeding)]) as IFeed[];

  const isDisabled = disStats.includes(data.status ?? "");

  return (
    <Stack align="flex-start" justify="flex-start" gap="md" component="section" style={{ overflow: "hidden" }}>
      <Flex wrap="nowrap" align="flex-start" maw="100%" w="100%" gap="md">
        <Stack gap="0px">
          <Title component="span" order={4} c="yellow.6">
            Подробная информация
          </Title>
          <Flex justify="flex-start" gap="4px" align="center">
            <Text>{title}</Text>
            <SexName sex={data.sex} name={data.snake_name} />
          </Flex>
          {data.tags != null && data.tags.length > 0 ? (
            <Text fw={500} size="xs" c="pink">
              {data.tags.map((t) => `#${t}`).join(" ")}
            </Text>
          ) : null}
          {data.stickers != null && data.stickers.length > 0 ? (
            <Flex gap="4px">
              {data.stickers.map((st) => (
                <ColorSwatch size="12" withShadow={false} key={st} color={st} />
              ))}
            </Flex>
          ) : null}
        </Stack>
        <Button leftSection="< " size="compact-xs" flex="0 0 81px" variant="default" ml="auto" onClick={() => window.history.back()}>
          Назад
        </Button>
      </Flex>

      {tab !== "tree" ? (
        <Flex gap="sm" maw="100%" w="100%" wrap="wrap">
          <Stack gap="sm">
            <Flex gap="sm">
              <Button size="compact-xs" variant="default" component="a" href={`/snakes/edit/${category}?id=${location.query.id}`} disabled={isDisabled}>
                Редактировать
              </Button>
              <Button size="compact-xs" onClick={() => (isFeedOpen.value = true)} disabled={isDisabled}>
                Добавить событие
              </Button>
            </Flex>
            <Flex gap="sm">
              <Button size="compact-xs" onClick={() => (isTagOpen.value = true)} color="pink">
                Тэги/Стикеры
              </Button>
              {!["on_sale", "reserved", "sold"].concat(disStats).includes(data.status) ? (
                <Button size="compact-xs" variant="default" component="a" href={`/market/add/${category}?id=${location.query.id}`}>
                  Выставить на продажу
                </Button>
              ) : null}
            </Flex>
          </Stack>

          <Box ml="auto" pl="md">
            <Indicator position="middle-start" inline size={8} color={snakeStatusToColor[data.status]} processing zIndex={3}>
              <Text fw={500} size="xs" ml="sm">
                {snakeStatusToLabel[data.status]}
              </Text>
            </Indicator>
          </Box>
        </Flex>
      ) : null}

      <Box m="0 auto">
        <SegmentedControl
          size="xs"
          value={tab}
          onChange={setTab}
          data={[
            { label: "Общее", value: "common" },
            { label: "Семейное древо", value: "tree" },
          ]}
        />
      </Box>
      {tab === "tree" ? (
        <RemoveScroll style={{ maxWidth: "100%", width: "100%", display: "flex" }}>
          <FamilyTree targetId={snakeId} category={category} currentMother={data.mother_id} currentFather={data.father_id} />
        </RemoveScroll>
      ) : (
        <>
          <Flex align="stretch" columnGap="xl" rowGap="sm" w="100%" direction={{ base: "column", sm: "row" }}>
            <Stack flex={{ base: "1", sm: "0 1 50%" }}>
              <ZoomImage pic={data.picture} />
            </Stack>
            <Stack gap="sm">
              <Box>
                <CopyButton value={snakeId} timeout={3000}>
                  {({ copied, copy }) => (
                    <Button onClick={copy} size="compact-xs" variant="default" rightSection={<IconSwitch icon={copied ? "check" : "copy"} width="16" height="16" style={{ stroke: "lime" }} />}>
                      {copied ? "Скопировано" : "Копировать id"}
                    </Button>
                  )}
                </CopyButton>
              </Box>
              <Text size="sm">Дата рождения — {getDate(data.date_hatch)}</Text>
              <Text size="sm">⌛ {getAge(data.date_hatch)}</Text>
              {data.price ? (
                <Text size="sm" component="div">
                  Стоимость приобретения — <NumberFormatter prefix="₽ " value={data.price} thousandSeparator=" " />
                </Text>
              ) : null}
            </Stack>
          </Flex>
          <Flex gap="sm" style={{ flexFlow: "row wrap" }}>
            {sortSnakeGenes(data.genes as any).map((a) => (
              <GenePill item={a} key={`${a.label}_${a.id}`} size="sm" />
            ))}
          </Flex>
          <ClutchInvolv category={category} snakeId={snakeId} sex={data.sex} />
          <BreedInvolv category={category} snakeId={snakeId} sex={data.sex} />
          <Paper shadow="sm" radius="md" p="sm" w="100%">
            <Text size="xs" c="dark.3">
              Ваше примечание
            </Text>
            <Space h="sm" />
            <Text size="sm">{data.notes ?? "Пусто"}</Text>
          </Paper>
          {!data?.weight && !isEmpty(data.feeding) && data.feeding?.every((a) => Object.values(a)?.every((b) => b == null)) ? (
            <Text size="sm" fw={500} ta="center" w="100%">
              Информация об изменении веса\кормлениях отсутствует
            </Text>
          ) : (
            <>
              <Box w="100%" maw="100%" className={css.selectables}>
                <Select label="Масштаб графика" data={detailsDict} value={scale} onChange={setScale as any} size="xs" />
                <Select label="На графике" data={subjectDict} value={view} onChange={setView as any} size="xs" />
                <Select label="Отображать данные" data={sliceDict} value={slice} onChange={setSlice as any} size="xs" />
              </Box>
              <ChartLine weightData={data?.weight} feedData={data?.feeding} scaleX={scale} view={view} dateSlice={slice} dateHatch={data.date_hatch} />
            </>
          )}
          <Button variant="default" leftSection={<IconSwitch icon="edit" width="16" height="16" />} onClick={() => (isEditStats.value = true)} disabled={(isEmpty(data?.feeding) && isEmpty(data?.weight)) || isDisabled} size="compact-xs" ml="auto">
            Корректировать данные
          </Button>
          <StackSimpleTable
            data={feedTable ?? []}
            columns={snakeFeedColumns}
            maxHeight={302}
            initSort={[
              {
                id: "feed_last_at",
                desc: true,
              },
            ]}
          />
          <Space h="lg" />
          <FeedSnakeSolo
            opened={isFeedOpen.value}
            close={() => {
              isFeedOpen.value = false;
            }}
            snake={data}
            category={category}
          />
          <SnakeTags
            opened={isTagOpen.value}
            close={() => {
              isTagOpen.value = false;
            }}
            snake={data}
            snakeTable={categoryToBaseTable[category]}
          />
          <Button variant="default" leftSection={<IconSwitch icon="edit" width="16" height="16" />} onClick={() => (isEditShed.value = true)} disabled={isEmpty(data?.shed) || isDisabled} size="compact-xs" ml="auto">
            Линьки
          </Button>
          <ChartBubble shedData={data.shed} />
          <Space h="lg" />
          <EditStats table={categoryToBaseTable[category]} opened={isEditStats.value} close={() => (isEditStats.value = false)} weight={data?.weight ?? []} feeding={data?.feeding ?? []} id={location.query.id} />
          <EditShed table={categoryToBaseTable[category]} opened={isEditShed.value} close={() => (isEditShed.value = false)} shed={data?.shed ?? []} id={location.query.id} />
        </>
      )}
    </Stack>
  );
}
