import bcrypt from "bcryptjs";
import type { IUserRepository } from "@/backend/domain/repositories";
import type { AuthUser, LoginInput, RegisterInput } from "@/backend/domain/types";
import type { IFolderRepository } from "@/backend/domain/repositories";

const DEFAULT_FOLDER_NAME = "기본";
const MIN_PASSWORD_LENGTH = 6;

export class AuthService {
  constructor(
    private readonly users: IUserRepository,
    private readonly folders: IFolderRepository
  ) {}

  async register(input: RegisterInput): Promise<AuthUser> {
    const email = input.email.trim().toLowerCase();
    const name = input.name.trim();
    const password = input.password;

    if (!email || !name || !password) {
      throw new Error("모든 항목을 입력해 주세요.");
    }

    if (!email.includes("@")) {
      throw new Error("올바른 이메일 형식이 아닙니다.");
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상이어야 합니다.`);
    }

    const existing = await this.users.findByEmail(email);
    if (existing) {
      throw new Error("이미 사용 중인 이메일입니다.");
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await this.users.create({ email, name, password: hashed });
    await this.folders.create(DEFAULT_FOLDER_NAME, user.id);

    return { id: user.id, email: user.email, name: user.name };
  }

  async login(input: LoginInput): Promise<AuthUser> {
    const email = input.email.trim().toLowerCase();
    const password = input.password;

    if (!email || !password) {
      throw new Error("이메일과 비밀번호를 입력해 주세요.");
    }

    const user = await this.users.findByEmail(email);
    if (!user) {
      throw new Error("이메일 또는 비밀번호가 올바르지 않습니다.");
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new Error("이메일 또는 비밀번호가 올바르지 않습니다.");
    }

    return { id: user.id, email: user.email, name: user.name };
  }

  async getUserById(id: string): Promise<AuthUser | null> {
    const user = await this.users.findById(id);
    if (!user) return null;
    return { id: user.id, email: user.email, name: user.name };
  }
}
