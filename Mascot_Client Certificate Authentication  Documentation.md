Page Contents

Client Certificate Authentication

To use the **Operator API**, you must generate a client certificate that allows you to send requests to the **Game Provider** as an authorized operator.

You can generate the certificate using any tool of your choice. Below is a guide using `openssl` on Linux.

Navigate to your project directory and create a folder where you will generate a private key and a client **Certificate Signing Request** (CSR) file.

For this guide, we'll name the folder `ssl`:

> **Attention:** Ensure that the `openssl` package is pre-installed on your system before proceeding, as it is required to execute the following commands.

Generate a private key and a CSR file:

> **Note:** You can fill in these fields with any values or leave them blank if allowed.
> 
> This information is not strictly validated or used.

> **Note:** We recommend leaving the certificate password (passphrase) empty for simplicity.

After executing the command, the `ssl` folder will contain the following files:

Copy the content of the `client.csr` file, paste it into the **CSR** text area on the home page of your back office account, and click the **Save** button, as shown in the image below.

After saving, you will receive a signed API certificate in the **Certificate** text area:

![certificate_creation.png](https://docs.mascot.games/certificate_creation.png)

> **Attention:** The certificate is valid for **5 years**. You can check its expiration date in your back office, as shown in the image above.
> 
> To avoid interruptions, the certificate must be reissued by the **Operator** before it expires.

Save the signed certificate content into a file named `client.crt` in the same folder.

Now, you have everything needed to use the API:  
• `client.key`: Your private key.  
• `client.crt`: Your signed certificate.

The final folder structure will look like this:

The `client.csr` file is no longer needed and can be safely removed.

> **Note:** _Step 3_ is required for operators using the [PHP API Client](https://docs.mascot.games/operator/v1#php-api-client).

To create the API key file, combine the contents of the `client.key` and `client.crt` files into a single file named `apikey.pem`.

This file is required by the [PHP API Client](https://docs.mascot.games/operator/v1#php-api-client).

On Linux, use the following commands:

The `apikey.pem` file serves as your access key to the **Operator API** service.

Before creating `apikey.pem`, ensure that the private key (`client.key`) matches the public certificate (`client.crt`):

The hashes of `client.crt` and `client.key` must match.

If they don’t, delete the `apikey.pem` file along with the `client.{crt,csr,key}` files, and repeat all steps from the beginning.

The `apikey.pem` file should contain the private key followed by the certificate:

Ensure that the certificate section locates directly after the private key section.

Run the following command from the `ssl` folder where the `apikey.pem` file is located:

This command will return a list of available games for the provided API Key.