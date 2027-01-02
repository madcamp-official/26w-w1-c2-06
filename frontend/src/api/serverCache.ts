// 서버에서 받은 것을 기억해 둬요. 화면을 옮겼다 돌아오면 기다리지 않고 먼저 보여 주고,
// 그사이 바뀐 것은 useServerData가 새로 받아서 고쳐요
let saved = new Map<string, unknown>();
let loading = new Map<string, Promise<unknown>>(); // 미리 받는 중인 것

export function getSaved<T>(key: string) {
  return (saved.get(key) ?? null) as T | null;
}

export function setSaved(key: string, data: unknown) {
  saved.set(key, data);
}

// 로그인이나 로그아웃을 하면 앞사람이 받은 것을 지워요
export function clearSaved() {
  saved = new Map();
  loading = new Map();
}

// 곧 볼 것 같은 화면을 미리 받아 둬요. 이미 있거나 받는 중이면 아무것도 안 해요
export function preload(key: string, load: () => Promise<unknown>) {
  if (saved.has(key) || loading.has(key)) return;

  const mySaved = saved; // 받는 사이에 다른 사람이 로그인하면 버려요
  const myLoading = loading;
  const promise = load();
  myLoading.set(key, promise);
  promise
    .then((data) => mySaved.set(key, data))
    .catch(() => {}) // 화면을 열 때 다시 받아요
    .finally(() => myLoading.delete(key));
}

// 미리 받는 중이면 그 답을 같이 기다려요
export function getLoading<T>(key: string) {
  return loading.get(key) as Promise<T> | undefined;
}
