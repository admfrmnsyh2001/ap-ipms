import net from 'node:net';

const CONTROLLER_PORT = 12345;

class RoadBlockerService {
  async open(ip: string) {
    await this.fire(ip, 'O');
  }

  async close(ip: string) {
    await this.fire(ip, 'C');
  }

  async hold(ip: string) {
    await this.fire(ip, 'H');
  }

  private fire(ip: string, payload: string) {
    return new Promise<void>((resolve, reject) => {
      const client = new net.Socket();

      client.connect(CONTROLLER_PORT, ip, () => {
        client.write(`|||${payload}\n`);
      });

      client.on('data', () => {
        client.destroy();
      });

      client.on('error', (err) => {
        console.error(`tcp err: ${err.message}`);
        reject(err);
      });

      client.on('close', () => {
        resolve();
      });
    });
  }
}

export const rb = new RoadBlockerService();
