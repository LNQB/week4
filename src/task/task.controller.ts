import { api } from "encore.dev/api";
import { TaskService, Task } from "./task.service";
import { PrismaClient } from '@prisma/client';
import { TaskDto } from "./dto/taskDto";
import { RedisService } from "../redis/redis.service";
import { updateTaskDto } from "./dto/updateTaskDto";

const prisma = new PrismaClient();
const taskService = new TaskService(prisma);

// Response wrapper cho danh sách tasks
export interface TaskList {
  items: Task[];
}

// Wrapper for single task response
export interface TaskItem {
  item: Task | null;
}

// GET /tasks → lấy tất cả task
export const listTasks = api(
    { expose: true, method: "GET", path: "/tasks" },
    async (): Promise<TaskList> => {
      const tasks = await taskService.getTasks();
      return { items: tasks };
    }
  );

export const addTask = api(
    { expose: true, method: "POST", path: "/tasks" },
    async (dto: TaskDto): Promise<Task> => {
        const created = await taskService.createTask(dto);

        // xóa cache
        await RedisService.deleteCache("tasks:popular");
        return created;
    }
  );

  export const getTaskById = api(
    { expose: true, method: "GET", path: "/tasks/:id" },
  async ({ id }: { id: string }): Promise<TaskItem> => {
      const item = await taskService.getTaskById(Number(id));
      return { item };
    }
  );
  export const deleteTask = api(
    { expose: true, method: "DELETE", path: "/tasks/:id" },
  async ({ id }: { id: string }): Promise<void> => {
      await taskService.deleteTask(id);
      // xóa cache
      await RedisService.deleteCache("tasks:popular");
    }
  );

  export const updateTask = api(
    { expose: true, method: "PUT", path: "/tasks/:id" },
    async (args: { id: string } & updateTaskDto): Promise<void> => {
      const { id, ...data } = args;
      await taskService.updateTask(id, data);
      // xóa cache
      await RedisService.deleteCache("tasks:popular");
    }
  );
  
  export const popularTasks = api(
    { expose: true, method: "GET", path: "/tasks/popular" },
  async (): Promise<TaskList> => {
      // 1️⃣ Kiểm tra cache
    const cached = await RedisService.getCache<Task[]>("tasks:popular");
      if (cached) {
        console.log("👉 Trả về từ Redis cache");
      return { items: cached };
      }
  
      // 2️⃣ Nếu cache chưa có, query DB
      // const popular = tasks.slice(0, 2); // giả lập 2 task đầu là phổ biến
      // const popular = tasks; // lấy hết tất cả tasks
      const popular = await prisma.task.findMany({
        orderBy: { completed: 'desc' },
        take: 1,
      });
      

  
      // 3️⃣ Lưu vào cache Redis (TTL 60s)
      await RedisService.setCache("tasks:popular", popular, 60);
  
      console.log("🔥 Lấy từ DB và lưu cache Redis");
    return { items: popular };
    }
  );
