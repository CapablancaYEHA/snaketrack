import { useEffect, useState } from "preact/hooks";
import { startSm } from "@/styles/theme";
import { Box, Button, CloseButton, Drawer, Flex, LoadingOverlay, Select, Space, Switch, Text, TextInput, Title } from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import { computed, signal } from "@preact/signals";
import { debounce, isEmpty } from "lodash-es";
import { MaxSelectedMulti } from "@/components/common/MaxSelectedMulti";
import { StackTable } from "@/components/common/StackTable/StackTable";
import { TransferSnake } from "@/components/common/forms/transferSnake/formTransferSnake";
import { SkelTable } from "@/components/common/skeletons";
import { Btn } from "@/components/navs/btn/Btn";
import { IconSwitch } from "@/components/navs/sidebar/icons/switch";
import { IResSnakesList, categoryToBaseTable } from "@/api/common";
import { useSupaGet, useTransferSnake } from "@/api/hooks";
import { useProfile } from "@/api/profile/hooks";
import { catVisited, sigRowSelection } from "@/pages/SnakeCategories";
import { declWord } from "@/utils/other";
import { snakeStatusToColor, snakeStatusToLabel } from "./Market/utils";
import { tableFiltArchive, tableFiltMulti, tableFiltSingle } from "./StackTable/filters";
import { makeListColumns } from "./const";
import { ChangeStatus } from "./forms/changeStatus/formChangeStatus";
import { FeedSnakesUniversal } from "./forms/feedSnake/formFeedUniversal";
import { FormMassSale } from "./forms/sellSnake/formMassSale";
import { sexHardcode } from "./forms/snakeBreed/common";
import { stickersForFilter } from "./forms/snakeTags/const";
import { SnakeTags } from "./forms/snakeTags/formSnakeTags";
import { MaxMultiGenes } from "./genetics/geneSelect";
import { categToConfigList, categToDeclTitle, maturityDict, statusDictionary } from "./utils";

const curId = signal<string | undefined>(undefined);
const isTransOpen = signal<boolean>(false);
const isFeedOpen = signal<boolean>(false);
const isTagOpen = signal<boolean>(false);
const isStatusOpen = signal<boolean>(false);
const isSaleOpen = signal<boolean>(false);

const base = {
  openFeed: (uuid) => {
    isFeedOpen.value = true;
    curId.value = uuid;
  },
  openTrans: (uuid) => {
    isTransOpen.value = true;
    curId.value = uuid;
  },
  openTag: (uuid) => {
    isTagOpen.value = true;
    curId.value = uuid;
  },
  openStatus: (uuid) => {
    isStatusOpen.value = true;
    curId.value = uuid;
  },
  openSale: (uuid) => {
    isSaleOpen.value = true;
    curId.value = uuid;
  },
};

export function SnakeCollectionList() {
  const filtName = computed(() => `SNAKES_FILTER_${catVisited.value.toUpperCase()}`)?.value;
  const storageFilter: any[] = (localStorage.getItem(filtName) && JSON.parse(localStorage.getItem(filtName) ?? "[]")) || [];
  const isMinSm = useMediaQuery(startSm);
  const [opened, { open, close }] = useDisclosure();
  const userId = localStorage.getItem("USER");
  const { data: profile } = useProfile(userId, userId != null);
  const { data: snakes, isPending, isRefetching, isError } = useSupaGet<IResSnakesList[]>(categToConfigList[catVisited.value]?.(userId), userId != null);
  const { mutate: trans, isPending: isTransPend } = useTransferSnake(catVisited.value);

  const [filt, setFilt] = useState<any[]>([]);
  const [globalFilter, setGlobalFilter] = useState<any>([]);

  const target = snakes?.find((b) => b.id === curId.value);
  const filteredSnakes = filt?.find((a) => a.id === "status")?.value.includes("archived") ? snakes : snakes?.filter((c) => c.status !== "archived");

  const debSearch = debounce(setGlobalFilter, 300);

  const isFilterNull = isEmpty(filt) && globalFilter.length === 0;
  const isNoSelection = isEmpty(sigRowSelection.value);

  useEffect(() => {
    setFilt(storageFilter);
  }, [JSON.stringify(storageFilter)]);

  useEffect(() => {
    sigRowSelection.value = {};
  }, [globalFilter, JSON.stringify(filt)]);

  return (
    <>
      <Flex wrap="nowrap" maw="100%" w="100%" gap="sm">
        <Button variant={isFilterNull ? "default" : "filled"} color={isFilterNull ? undefined : "blue"} leftSection={<IconSwitch icon="adjust" width="16" height="16" />} onClick={open} size="compact-xs">
          Фильтры {isFilterNull ? "" : "применены"}
        </Button>
        <Button fullWidth={false} size="compact-xs" variant="default" component="a" href={`/snakes/import/${catVisited.value}`} ml="auto">
          Импортировать
        </Button>
        <Btn fullWidth={false} size="compact-xs" component="a" href={`/snakes/add/${catVisited.value}`}>
          Добавить
        </Btn>
      </Flex>
      {isPending ? <SkelTable /> : null}
      {isError ? (
        <Text fw={500} c="var(--mantine-color-error)">
          Произошла ошибка запроса
        </Text>
      ) : !isPending && isEmpty(snakes) ? (
        <Text fw={500}>{declWord(5, categToDeclTitle[catVisited.value], true)} у вас нет</Text>
      ) : (
        <>
          <Box maw="100%" w="100%">
            <Switch
              size="xs"
              color="blue"
              label={
                <>
                  <Text size="xs" component="span">
                    показать только{" "}
                  </Text>
                  <Text fw={500} size="xs" c={snakeStatusToColor["archived"]} component="span">
                    {snakeStatusToLabel["archived"]}
                  </Text>
                </>
              }
              onChange={() => {
                const cur = filt?.find((a) => a.id === "status")?.value?.length === 1 && filt?.find((a) => a.id === "status")?.value.includes("archived");
                tableFiltArchive(setFilt, cur ? [] : ["archived"], "status", filtName);
                sigRowSelection.value = {};
              }}
              checked={filt?.find((a) => a.id === "status")?.value?.length === 1 && filt?.find((a) => a.id === "status")?.value.includes("archived")}
            />
          </Box>
          <Box style={{ alignSelf: "start" }} maw="100%" w="100%">
            <TextInput
              size="xs"
              flex="1 1 auto"
              placeholder="Поиск по примечаниям, именам"
              onChange={(e: any) => debSearch(e.target.value!)}
              value={globalFilter}
              rightSection={<CloseButton aria-label="Clear input" onClick={() => debSearch("")} style={{ display: !isEmpty(globalFilter) ? undefined : "none" }} />}
              leftSection={<IconSwitch icon="search" />}
            />
          </Box>
          <StackTable
            data={filteredSnakes ?? []}
            columns={makeListColumns(base)}
            columnFilters={filt}
            setColumnFilters={setFilt}
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
            onRowSelect={(n: any) => {
              const cur = sigRowSelection.value;
              sigRowSelection.value = n(cur);
            }}
            rowSelection={sigRowSelection.value}
            estimateSize={274}
            initSort={[
              {
                id: "names",
                desc: false,
              },
            ]}
          />
        </>
      )}
      <TransferSnake
        opened={isTransOpen.value}
        close={() => {
          curId.value = undefined;
          isTransOpen.value = false;
        }}
        snekId={curId.value!}
        snekName={target?.snake_name ?? ""}
        handleTrans={trans}
        isPend={isTransPend}
      />
      <FeedSnakesUniversal
        opened={isFeedOpen.value}
        close={() => {
          curId.value = undefined;
          isFeedOpen.value = false;
        }}
        onSucc={() => (sigRowSelection.value = {})}
        snakes={!isNoSelection ? snakes?.filter((s) => sigRowSelection.value[s.id]) : target ? [target] : undefined}
        table={categoryToBaseTable[catVisited.value]}
        category={catVisited.value}
      />
      <SnakeTags
        opened={isTagOpen.value && Boolean(curId.value)}
        close={() => {
          curId.value = undefined;
          isTagOpen.value = false;
        }}
        snake={target}
        snakeTable={categoryToBaseTable[catVisited.value]}
      />
      <ChangeStatus
        opened={isStatusOpen.value}
        close={() => {
          curId.value = undefined;
          isStatusOpen.value = false;
        }}
        onSucc={() => (sigRowSelection.value = {})}
        table={categoryToBaseTable[catVisited.value]}
        snakes={!isNoSelection ? snakes?.filter((s) => sigRowSelection.value[s.id]) : target ? [target] : undefined}
        category={catVisited.value}
      />
      <FormMassSale
        opened={isSaleOpen.value}
        close={() => {
          curId.value = undefined;
          isSaleOpen.value = false;
        }}
        onSucc={() => (sigRowSelection.value = {})}
        table={categoryToBaseTable[catVisited.value]}
        snakes={!isNoSelection ? snakes?.filter((s) => sigRowSelection.value[s.id]) : target ? [target] : undefined}
        category={catVisited.value}
        profile={profile}
      />
      <Drawer
        opened={opened}
        onClose={close}
        title={<Title order={5}>Фильтрация</Title>}
        position="top"
        offset="calc(16px + env(safe-area-inset-top))"
        styles={{
          inner: {
            justifyContent: "center",
          },
          content: {
            height: "auto",
            width: "auto",
            maxWidth: isMinSm ? "640px" : "100%",
          },
        }}
        keepMounted
        lockScroll={false}
      >
        {!isFilterNull ? (
          <>
            <Button
              size="compact-xs"
              color="red"
              onClick={() => {
                setFilt([]);
                localStorage.setItem(filtName, JSON.stringify([]));
              }}
              rightSection={<IconSwitch icon="cross" width="12" height="12" />}
            >
              Сбросить всё
            </Button>
            <Space h="xs" />
          </>
        ) : null}
        <Flex gap="md" wrap="nowrap" align="end" flex="1 1 auto">
          <Flex gap="md" wrap="nowrap" align="end" flex="1 1 auto">
            <MaxMultiGenes onChange={(a) => tableFiltMulti(setFilt, a, "genes", filtName)} category={catVisited.value} initVal={filt?.find((a) => a.id === "genes")?.value} />
          </Flex>
        </Flex>
        <Space h="md" />
        <Flex wrap="nowrap" align="flex-start" flex="1 1 auto" miw={0} gap="md">
          <MaxSelectedMulti miw={0} flex="1 1 50%" label="Возраст" onChange={(a) => tableFiltMulti(setFilt, a, "date_hatch", filtName)} initVal={filt?.find((a) => a.id === "date_hatch")?.value} data={maturityDict} dataHasLabel />
          <Select flex="1 1 50%" miw={0} data={sexHardcode} onChange={(a: any) => tableFiltSingle(setFilt, a, "sex", filtName)} defaultValue={null} value={filt?.find((a) => a.id === "sex")?.value ?? null} label="Пол" placeholder="Неопред" />
        </Flex>
        <Flex wrap="nowrap" align="flex-start" flex="1 1 auto" miw={0} gap="md">
          <MaxSelectedMulti miw={0} flex="1 1 50%" label="Тэги" onChange={(a) => tableFiltMulti(setFilt, a, "tags", filtName)} initVal={filt?.find((a) => a.id === "tags")?.value} data={profile?.snake_tags ?? []} />
        </Flex>
        <Flex wrap="nowrap" align="flex-start" flex="1 1 auto" miw={0} gap="md">
          <MaxSelectedMulti miw={0} flex="1 1 auto" label="Стикеры" onChange={(a) => tableFiltMulti(setFilt, a, "stickers", filtName)} initVal={filt?.find((a) => a.id === "stickers")?.value} data={stickersForFilter} dataHasLabel />
        </Flex>
        <Flex wrap="nowrap" align="flex-start" flex="1 1 auto" miw={0} gap="md">
          <MaxSelectedMulti miw={0} flex="1 1 50%" label="Статус" onChange={(a) => tableFiltMulti(setFilt, a, "status", filtName)} initVal={filt?.find((a) => a.id === "status")?.value} data={statusDictionary} dataHasLabel />
        </Flex>
      </Drawer>
      {isRefetching ? <LoadingOverlay visible zIndex={30} overlayProps={{ radius: "sm", blur: 2, backgroundOpacity: 0.5 }} /> : null}
    </>
  );
}
