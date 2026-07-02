import cuid from "cuid";
import slugify from "slugify";

interface IFileProps {
  fileName: string;
}

class File {
  fileName = "";

  constructor(props: IFileProps) {
    const { fileName } = props;
    this.fileName = fileName;
  }

  transformFileName = () => {
    const { name } = this.parseFileName();
    const safeFilename = slugify(name, { replacement: "-" });
    const id = cuid();

    return `${safeFilename}-${id}`;
  };

  private parseFileName = () => {
    if (!this.fileName) {
      return { name: "", extension: "", fileName: "" };
    }

    const splittedFilename = this.fileName.split(".");
    const name = splittedFilename.slice(0, -1).join(".");
    const extension = splittedFilename.reverse()[0].toLowerCase();

    return { name, extension, fileName: `${name}.${extension}` };
  };
}

export default File;
