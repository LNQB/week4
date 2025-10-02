import { PrismaClient } from '@prisma/client';
import { TaskDto } from './dto/taskDto';
import { updateTaskDto } from './dto/updateTaskDto';


export interface Task{
    id: number;
    title: string;
    completed: boolean;
}


export class TaskService {
    constructor(private readonly prisma: PrismaClient) {}

    async createTask(task: TaskDto): Promise<Task> {
        return this.prisma.task.create({
            data: {
                title: task.title,
                completed: false
            }
        });
    }
    
    async getTasks(): Promise<Task[]> {
        return this.prisma.task.findMany();
    }

    async getTaskById(id: number): Promise<Task | null> {
        return this.prisma.task.findUnique({
            where: { id: (Number(id)) }
        });
    }

    async deleteTask(id: string): Promise<void> {       
        await this.prisma.task.delete({
            where: { id: parseInt(id) }
        });
    }

    async updateTask(id: string, task: updateTaskDto): Promise<void> {
        await this.prisma.task.update({
            where: { id: parseInt(id) },
            data: {
                title: task.title,
                completed: task.completed
            }
        });
    }
}
