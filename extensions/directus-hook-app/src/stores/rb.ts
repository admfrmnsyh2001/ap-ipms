import net from 'node:net';

const CONTROLLER_PORT = 12345;

class RoadBlockerService {
  async open(ip: string) {
    console.info('rb open');
    await this.fire(ip, 'O');
  }

  async close(ip: string) {
    console.info('rb close');
    await this.fire(ip, 'C');
  }

  async hold(ip: string) {
    console.info('rb hold');
    await this.fire(ip, 'H');
  }

  private fire(ip: string, payload: string) {
    return new Promise<void>((resolve, reject) => {
      const client = new net.Socket();

      client.connect(CONTROLLER_PORT, ip, () => {
        client.write(`|||${payload}\n`);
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
