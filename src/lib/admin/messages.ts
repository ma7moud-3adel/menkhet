import { GitHubError } from "./github";

const MESSAGES = {
  token: "التوكن غلط أو مدته انتهت. اعمل واحد جديد والصقه هنا.",
  access: "التوكن مش واصل للمشروع. اتأكد إنك اخترت المشروع الصح، وإن Contents عليها Read and write.",
  limit: "GitHub وقفنا شوية عشان الطلبات كترت. استنى كام دقيقة وجرّب تاني.",
  offline: "مفيش اتصال بـ GitHub. راجع النت وجرّب تاني.",
  moved: "الموقع اتحدّث وإحنا بنحفظ. جرّب تاني.",
  server: "GitHub فيه مشكلة دلوقتي. استنى شوية وجرّب تاني.",
};
export const messageFor = (error: unknown) => (error instanceof GitHubError ? MESSAGES[error.problem] : "حصلت مشكلة مش متوقعة. جرّب تاني.");
